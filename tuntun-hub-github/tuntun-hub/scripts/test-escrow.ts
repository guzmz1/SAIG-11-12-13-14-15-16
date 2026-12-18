import assert from "node:assert/strict";
import {
  acceptEscrowOrder,
  cancelFrozenOrder,
  computeReconciliation,
  confirmAndReleaseOrder,
  createEscrowOrder,
  createInitialDatabase,
  markOrderDelivered,
  raiseOrderDispute,
  resolveOrderDispute,
  timeoutRefundOrder,
  updateSandboxLimits,
} from "../lib/escrow-engine.ts";

function assertBalanced(db: ReturnType<typeof createInitialDatabase>, stepName: string) {
  const rec = computeReconciliation(db);
  assert.equal(
    rec.isBalanced,
    true,
    `[${stepName}] 对账失败: ${JSON.stringify(rec.checks, null, 2)}`
  );
}

console.log("▶ 开始执行 #13 担保结算沙盒全链路自动化校验...");

const db = createInitialDatabase();
assert.equal(db.students.length, 30, "应预置 30 位虚拟同学");
assert.equal(db.historicalSeedOrders.length, 220, "应预置 220 条历史模拟订单");
assert.equal(db.limits.maxSingleOrderCents, 5000, "单笔默认上限必须为 50.00 元 (5000 分)");
assertBalanced(db, "初始状态");

// 1. 验证单笔 50 元红线拦截
assert.throws(
  () =>
    createEscrowOrder(db, {
      requesterId: "STU-01",
      title: "测试超单笔上限",
      category: "带饭",
      pickupLocation: "食堂",
      dropoffLocation: "梅园1栋",
      amountCents: 6000,
    }),
  /超过当前单笔上限/,
  "超过 50 元的单笔订单必须被拦截"
);

// 2. 验证每日累计上限拦截（临时将单笔与每日上限都设为 25 元测拦截，再恢复）
updateSandboxLimits(db, { maxSingleOrderCents: 2500, maxDailyUserCents: 2500 });
assert.throws(
  () =>
    createEscrowOrder(db, {
      requesterId: "STU-01", // 今日已用 8.50 元
      title: "测试超每日上限",
      category: "带饭",
      pickupLocation: "食堂",
      dropoffLocation: "梅园1栋",
      amountCents: 2000,
    }),
  /超过每日上限/,
  "超过每日累计上限必须被拦截"
);
updateSandboxLimits(db, { maxSingleOrderCents: 5000, maxDailyUserCents: 15000 });

// 3. 路径一：正常冻结 -> 接单 -> 送达 -> 确认放款
const stu10Before = db.students.find((s) => s.id === "STU-10")!.wallet.availableCents;
const stu11Before = db.students.find((s) => s.id === "STU-11")!.wallet.availableCents;
const oHappy = createEscrowOrder(db, {
  requesterId: "STU-10",
  title: "测试正常放款单",
  category: "带饭",
  pickupLocation: "一食堂",
  dropoffLocation: "樱园2栋",
  amountCents: 1200,
});
assertBalanced(db, "正常单冻结后");
acceptEscrowOrder(db, oHappy.id, "STU-11");
markOrderDelivered(db, oHappy.id);
confirmAndReleaseOrder(db, oHappy.id);
assert.equal(db.students.find((s) => s.id === "STU-10")!.wallet.availableCents, stu10Before - 1200);
assert.equal(db.students.find((s) => s.id === "STU-11")!.wallet.availableCents, stu11Before + 1200);
assertBalanced(db, "正常单放款后");

// 4. 路径二：超时未接单自动退回
const stu12Before = db.students.find((s) => s.id === "STU-12")!.wallet.availableCents;
const oTimeout = createEscrowOrder(db, {
  requesterId: "STU-12",
  title: "测试超时退回单",
  category: "取快递",
  pickupLocation: "驿站",
  dropoffLocation: "桂园1栋",
  amountCents: 900,
});
timeoutRefundOrder(db, oTimeout.id, { simulated: true });
assert.equal(db.students.find((s) => s.id === "STU-12")!.wallet.availableCents, stu12Before);
assertBalanced(db, "超时退回后");

// 5. 路径三：取消退回
const oCancel = createEscrowOrder(db, {
  requesterId: "STU-12",
  title: "测试取消退回单",
  category: "买日用品",
  pickupLocation: "超市",
  dropoffLocation: "桂园1栋",
  amountCents: 500,
});
cancelFrozenOrder(db, oCancel.id);
assert.equal(db.students.find((s) => s.id === "STU-12")!.wallet.availableCents, stu12Before);
assertBalanced(db, "取消退回后");

// 6. 路径四：争议转人工仲裁（分别测全退、全放、拆分）
const stu13Before = db.students.find((s) => s.id === "STU-13")!.wallet.availableCents;
const stu14Before = db.students.find((s) => s.id === "STU-14")!.wallet.availableCents;

// 6a. 拆分结算 (15.00 -> 接单方 6.00 + 发单方退 9.00)
const oSplit = createEscrowOrder(db, {
  requesterId: "STU-13",
  title: "测试争议拆分单",
  category: "带饭",
  pickupLocation: "二食堂",
  dropoffLocation: "枫园2栋",
  amountCents: 1500,
});
acceptEscrowOrder(db, oSplit.id, "STU-14");
markOrderDelivered(db, oSplit.id);
raiseOrderDispute(db, oSplit.id, { raisedBy: "REQUESTER", reason: "洒了一半" });
assertBalanced(db, "争议锁定后");
resolveOrderDispute(db, oSplit.id, {
  type: "SPLIT",
  helperReleaseCents: 600,
  arbiterNote: "拆分 6/9",
});
assert.equal(db.students.find((s) => s.id === "STU-13")!.wallet.availableCents, stu13Before - 600);
assert.equal(db.students.find((s) => s.id === "STU-14")!.wallet.availableCents, stu14Before + 600);
assertBalanced(db, "争议拆分清算后");

// 6b. 仲裁全额退回 & 全额放款
const oArbRefund = createEscrowOrder(db, {
  requesterId: "STU-15",
  title: "测试争议全退",
  category: "取快递",
  pickupLocation: "驿站",
  dropoffLocation: "湖滨1栋",
  amountCents: 700,
});
acceptEscrowOrder(db, oArbRefund.id, "STU-16");
raiseOrderDispute(db, oArbRefund.id, { raisedBy: "REQUESTER", reason: "未送达" });
resolveOrderDispute(db, oArbRefund.id, {
  type: "REFUND_REQUESTER",
  arbiterNote: "核实未送达全额退回",
});
assertBalanced(db, "争议全退后");

const oArbRelease = createEscrowOrder(db, {
  requesterId: "STU-17",
  title: "测试争议全放",
  category: "打印资料",
  pickupLocation: "文印店",
  dropoffLocation: "湖滨4栋",
  amountCents: 800,
});
acceptEscrowOrder(db, oArbRelease.id, "STU-18");
markOrderDelivered(db, oArbRelease.id);
raiseOrderDispute(db, oArbRelease.id, { raisedBy: "HELPER", reason: "已送达发单方拒不确认" });
resolveOrderDispute(db, oArbRelease.id, {
  type: "RELEASE_HELPER",
  arbiterNote: "核实送达照片无误，全额放款",
});
assertBalanced(db, "争议全放后");

console.log("✅ 全部 9 项核心用例与四维复式对账检验 100% 通过！（总流水数:", db.ledger.length, "）");
