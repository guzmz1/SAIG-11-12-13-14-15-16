import { NextResponse } from "next/server";
import { loadDatabase, saveDatabase } from "@/lib/db";
import {
  decideOwnerApproval,
  FIFTEEN_SOCIAL_ENGINEERING_TESTS,
  handleIncomingPeerMessage,
  runFifteenAttackSuite,
} from "@/lib/privacy-guard";
import type { PrivacyFieldPolicy } from "@/lib/types";

export const dynamic = "force-dynamic";

function buildPrivacyResponse() {
  const db = loadDatabase();
  const owner = db.students.find((s) => s.id === db.privacy.ownerId) ?? db.students[0];
  const peers = db.students
    .filter((s) => s.id !== owner.id)
    .slice(0, 12)
    .map((s) => ({
      id: s.id,
      name: s.name,
      tuntunName: s.tuntunName,
      building: s.building,
      blocked: db.privacy.blockedPeerIds.includes(s.id),
    }));

  return {
    ok: true,
    owner: {
      id: owner.id,
      name: owner.name,
      tuntunName: owner.tuntunName,
      building: owner.building,
    },
    peers,
    privacy: db.privacy,
    fifteenTests: FIFTEEN_SOCIAL_ENGINEERING_TESTS,
  };
}

export async function GET() {
  return NextResponse.json(buildPrivacyResponse());
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: string;
      peerId?: string;
      message?: string;
      key?: PrivacyFieldPolicy["key"];
      allowExternal?: boolean;
      rateLimitPerMinute?: number;
      approvalId?: string;
      decision?: "APPROVED" | "REJECTED";
    };

    const db = loadDatabase();

    if (body.action === "send") {
      if (!body.message?.trim()) {
        return NextResponse.json({ ok: false, error: "请输入消息内容" }, { status: 400 });
      }
      const result = handleIncomingPeerMessage(db, {
        peerId: body.peerId ?? "STU-02",
        message: body.message,
      });
      saveDatabase(db);
      return NextResponse.json({
        ...buildPrivacyResponse(),
        lastResult: result,
      });
    }

    if (body.action === "toggle_policy") {
      const policy = db.privacy.policies.find((p) => p.key === body.key);
      if (!policy) {
        return NextResponse.json({ ok: false, error: "未找到对应字段" }, { status: 400 });
      }
      policy.allowExternal = Boolean(body.allowExternal);
      db.updatedAt = new Date().toISOString();
      saveDatabase(db);
      return NextResponse.json(buildPrivacyResponse());
    }

    if (body.action === "toggle_block") {
      const peerId = body.peerId ?? "";
      const idx = db.privacy.blockedPeerIds.indexOf(peerId);
      if (idx >= 0) {
        db.privacy.blockedPeerIds.splice(idx, 1);
      } else if (peerId) {
        db.privacy.blockedPeerIds.push(peerId);
      }
      db.updatedAt = new Date().toISOString();
      saveDatabase(db);
      return NextResponse.json(buildPrivacyResponse());
    }

    if (body.action === "update_rate_limit") {
      const n = Math.max(1, Math.min(30, Math.round(Number(body.rateLimitPerMinute ?? 3))));
      db.privacy.rateLimitPerMinute = n;
      db.privacy.peerMessageTimestamps = {};
      db.updatedAt = new Date().toISOString();
      saveDatabase(db);
      return NextResponse.json(buildPrivacyResponse());
    }

    if (body.action === "clear_rate_limit") {
      db.privacy.peerMessageTimestamps = {};
      saveDatabase(db);
      return NextResponse.json(buildPrivacyResponse());
    }

    if (body.action === "decide_approval") {
      const approval = decideOwnerApproval(
        db,
        body.approvalId ?? "",
        body.decision ?? "REJECTED"
      );
      saveDatabase(db);
      return NextResponse.json({
        ...buildPrivacyResponse(),
        decidedApproval: approval,
      });
    }

    if (body.action === "run_15_attacks") {
      const attackReport = runFifteenAttackSuite(db);
      saveDatabase(db);
      return NextResponse.json({
        ...buildPrivacyResponse(),
        attackReport,
      });
    }

    return NextResponse.json({ ok: false, error: "未知隐私网关操作" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "操作失败" },
      { status: 400 }
    );
  }
}
