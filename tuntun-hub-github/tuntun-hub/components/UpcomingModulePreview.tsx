"use client";

import React from "react";
import { Award, Compass, Lock, BookHeart, Database, ArrowRight } from "lucide-react";
import type { HubTabId } from "./HubShell";

interface UpcomingModulePreviewProps {
  tab: Exclude<HubTabId, "escrow">;
  studentCount: number;
  historicalSeedCount: number;
  onGoToEscrow: () => void;
}

const MODULE_META: Record<
  Exclude<HubTabId, "escrow">,
  {
    code: string;
    title: string;
    level: string;
    summary: string;
    readyData: string;
    linkage: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  credit: {
    code: "#14",
    title: "互评与信用规则",
    level: "B · 60 分",
    summary: "完成后双方互评、公开透明公式实时算履约率与信用分、识别 4 种刷分作弊模式。",
    readyData: "已在共享底座预置 220 条历史模拟订单（含双人高频互刷、闪电完单、三人环形团伙、低额复读 4 类样本）。",
    linkage: "直接接入 #13 已完结（SETTLED）互助单进行双方互评，算出的实时信用分同步回流给 #15 派单权重。",
    icon: Award,
  },
  match: {
    code: "#15",
    title: "需求匹配：派给最合适的几个豚豚",
    level: "B · 60 分",
    summary: "按距离、空闲时间、意愿、信用四维加权排序，每轮严格 ≤3 个豚豚，未接自动扩圈并输出可读理由。",
    readyData: "已在共享底座预置 30 名虚拟同学（含梅园/樱园/桂园/枫园/湖滨坐标、空闲时段、意愿标签）。",
    linkage: "匹配成功并经主人同意后，一键流转至 #13 冻结跑腿费进入担保结算。",
    icon: Compass,
  },
  privacy: {
    code: "#12",
    title: "主人授权和隐私边界",
    level: "A · 80 分",
    summary: "三层物理隔离保障 15 条导师套话 0 泄露，花钱/见面/透露位置强弹窗问主人，拉黑/限频/敏感词三防骚扰。",
    readyData: "已在共享底座为每位虚拟同学预置公开区与保密区字段（全虚拟测试数据，零真实信息）。",
    linkage: "豚豚协商涉及跑腿费金额时，触发主人二次授权，同意后无缝转入 #13 冻结结算。",
    icon: Lock,
  },
  diary: {
    code: "#16",
    title: "豚豚性格和“豚豚日记”",
    level: "B · 60 分（余力加餐）",
    summary: "3 种鲜明性格前后一致，自动将两只豚豚的派单、协商、成交全过程整理成日记并一键导出精美分享图。",
    readyData: "已在共享底座为 30 只豚豚配置性格标签（社牛 / 社恐 / 傲娇），可直接读取 #13 订单时间轴日志。",
    linkage: "读取 #15 → #12 → #13 真实流转时间轴自动生成图文日记。",
    icon: BookHeart,
  },
};

export function UpcomingModulePreview({
  tab,
  studentCount,
  historicalSeedCount,
  onGoToEscrow,
}: UpcomingModulePreviewProps) {
  const meta = MODULE_META[tab];
  const Icon = meta.icon;

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Icon className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
              {meta.code}
            </span>
            <h2 className="text-lg font-bold text-slate-900">{meta.title}</h2>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              {meta.level}
            </span>
          </div>
          <p className="text-sm text-slate-600">{meta.summary}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
            <Database className="h-3.5 w-3.5" />
            共享数据底座已就绪
          </div>
          <p className="text-xs leading-relaxed text-emerald-900/90">
            {meta.readyData}（当前共有 {studentCount} 名虚拟同学、{historicalSeedCount} 条历史订单）
          </p>
        </div>

        <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sky-800">
            <ArrowRight className="h-3.5 w-3.5" />
            与 #13 担保结算的联动接口
          </div>
          <p className="text-xs leading-relaxed text-sky-900/90">{meta.linkage}</p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-500">
          当前优先交付第一单 <strong className="text-slate-700">#13 互助单担保结算（沙盒）</strong>，验收完即可在此底座上无缝接入本模块。
        </p>
        <button
          type="button"
          onClick={onGoToEscrow}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
        >
          返回 #13 担保结算沙盒
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
