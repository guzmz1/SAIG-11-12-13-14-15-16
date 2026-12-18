"use client";

import React, { useEffect, useState } from "react";
import {
  BookHeart,
  Download,
  MessageCircle,
  Sparkles,
  Wand2,
} from "lucide-react";
import type { PersonalityType, TuntunDiaryEntry } from "@/lib/types";
import type { PersonalityProfile } from "@/lib/diary-generator";
import { formatYuan } from "@/lib/format";

interface DiaryOrderRef {
  id: string;
  title: string;
  status: string;
  amountCents: number;
}

function TuntunAvatarSvg({
  personality,
  size = 56,
}: {
  personality: PersonalityType;
  size?: number;
}) {
  const bg =
    personality === "social"
      ? "#F59E0B"
      : personality === "shy"
      ? "#0EA5E9"
      : "#7C3AED";
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-label="豚豚原创示意形象"
      className="shrink-0"
    >
      <rect width="64" height="64" rx="18" fill={bg} />
      <circle cx="21" cy="20" r="6" fill="#FFFFFF" />
      <circle cx="43" cy="20" r="6" fill="#FFFFFF" />
      <circle cx="32" cy="35" r="19" fill="#FFFFFF" />
      {/* Eyes by personality */}
      {personality === "social" && (
        <>
          <circle cx="25" cy="33" r="2.8" fill="#0F172A" />
          <circle cx="39" cy="33" r="2.8" fill="#0F172A" />
          <circle cx="20" cy="38" r="3" fill="#FDA4AF" fillOpacity="0.7" />
          <circle cx="44" cy="38" r="3" fill="#FDA4AF" fillOpacity="0.7" />
          <path d="M 27 40 Q 32 45 37 40" stroke="#0F172A" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}
      {personality === "shy" && (
        <>
          <rect x="20" y="29" width="10" height="7" rx="3" fill="none" stroke="#0284C7" strokeWidth="1.8" />
          <rect x="34" y="29" width="10" height="7" rx="3" fill="none" stroke="#0284C7" strokeWidth="1.8" />
          <line x1="30" y1="32.5" x2="34" y2="32.5" stroke="#0284C7" strokeWidth="1.6" />
          <circle cx="25" cy="32.5" r="1.8" fill="#0F172A" />
          <circle cx="39" cy="32.5" r="1.8" fill="#0F172A" />
          <path d="M 29 41 Q 32 43 35 41" stroke="#0F172A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </>
      )}
      {personality === "tsundere" && (
        <>
          <line x1="21" y1="28" x2="28" y2="31" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <line x1="43" y1="28" x2="36" y2="31" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <circle cx="25" cy="34" r="2.3" fill="#0F172A" />
          <circle cx="39" cy="34" r="2.3" fill="#0F172A" />
          <path d="M 28 42 Q 32 39 36 42" stroke="#0F172A" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

// Pure HTML5 Canvas high-DPI PNG share card renderer (zero CORS / zero font glitches)
function exportDiarySharePng(diary: TuntunDiaryEntry, profile: PersonalityProfile) {
  const width = 960;
  const height = 1240;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Soft gradient poster background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  if (diary.personality === "social") {
    grad.addColorStop(0, "#FFFBEB");
    grad.addColorStop(1, "#FEF3C7");
  } else if (diary.personality === "shy") {
    grad.addColorStop(0, "#F0F9FF");
    grad.addColorStop(1, "#E0F2FE");
  } else {
    grad.addColorStop(0, "#F5F3FF");
    grad.addColorStop(1, "#EDE9FE");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Inner white paper card
  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.10)";
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  roundRect(48, 48, width - 96, height - 96, 36);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.restore();

  // Header accent bar
  roundRect(84, 84, width - 168, 128, 24);
  ctx.fillStyle = profile.badgeBg;
  ctx.fill();

  // Badge circle mascot
  ctx.beginPath();
  ctx.arc(154, 148, 38, 0, Math.PI * 2);
  ctx.fillStyle = profile.accentHex;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(154, 152, 24, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  ctx.arc(145, 149, 3.2, 0, Math.PI * 2);
  ctx.arc(163, 149, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 30px 'PingFang SC', 'Microsoft YaHei', sans-serif";
  ctx.fillText(`${diary.tuntunName}的今日互助日记`, 214, 138);
  ctx.fillStyle = "#475569";
  ctx.font = "20px 'PingFang SC', 'Microsoft YaHei', sans-serif";
  ctx.fillText(
    `${diary.dateLabel}  ·  ${profile.name}  ·  ${diary.moodTag}`,
    214,
    176
  );

  // Title
  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 34px 'PingFang SC', 'Microsoft YaHei', sans-serif";
  ctx.fillText(diary.title.slice(0, 24), 84, 276);

  // Helper text wrap
  const drawWrapped = (
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number
  ): number => {
    let line = "";
    let curY = y;
    for (const ch of text) {
      const test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        ctx.fillText(line, x, curY);
        line = ch;
        curY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
      curY += lineHeight;
    }
    return curY;
  };

  // Diary Body
  ctx.fillStyle = "#334155";
  ctx.font = "24px 'PingFang SC', 'Microsoft YaHei', sans-serif";
  let nextY = drawWrapped(diary.diaryBody, 84, 336, width - 168, 40);

  // Negotiation Steps Box
  nextY += 20;
  roundRect(84, nextY, width - 168, Math.min(360, 72 + diary.negotiationSteps.length * 68), 22);
  ctx.fillStyle = "#F8FAFC";
  ctx.fill();
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 22px 'PingFang SC', 'Microsoft YaHei', sans-serif";
  ctx.fillText("📝 两只豚豚商量全过程回放", 112, nextY + 42);

  let stepY = nextY + 84;
  for (const step of diary.negotiationSteps.slice(0, 4)) {
    ctx.fillStyle = profile.accentHex;
    ctx.font = "bold 19px monospace";
    ctx.fillText(step.time, 112, stepY);

    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 19px 'PingFang SC', 'Microsoft YaHei', sans-serif";
    ctx.fillText(`${step.speaker}：`, 188, stepY);

    ctx.fillStyle = "#475569";
    ctx.font = "19px 'PingFang SC', 'Microsoft YaHei', sans-serif";
    const clipped =
      step.summary.length > 34 ? `${step.summary.slice(0, 34)}...` : step.summary;
    ctx.fillText(clipped, 188, stepY + 28);
    stepY += 66;
  }

  // Closing quote
  const quoteY = height - 210;
  roundRect(84, quoteY, width - 168, 86, 18);
  ctx.fillStyle = profile.badgeBg;
  ctx.fill();
  ctx.fillStyle = "#1E293B";
  ctx.font = "italic bold 22px 'PingFang SC', 'Microsoft YaHei', sans-serif";
  drawWrapped(diary.closingQuote, 112, quoteY + 38, width - 224, 32);

  // Footer compliance notice
  ctx.fillStyle = "#94A3B8";
  ctx.font = "17px 'PingFang SC', 'Microsoft YaHei', sans-serif";
  ctx.fillText(
    "武汉市青年卡 · 豚豚校园互助中枢（#16 豚豚日记分享卡 · 示意形象仅限比赛展示，不作商用）",
    84,
    height - 76
  );

  const link = document.createElement("a");
  link.download = `${diary.id}-${diary.personality}-share.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function DiaryWorkbench() {
  const [diaries, setDiaries] = useState<TuntunDiaryEntry[]>([]);
  const [profiles, setProfiles] = useState<Record<PersonalityType, PersonalityProfile> | null>(
    null
  );
  const [orders, setOrders] = useState<DiaryOrderRef[]>([]);
  const [selectedPersonality, setSelectedPersonality] = useState<PersonalityType>("social");
  const [selectedDiaryId, setSelectedDiaryId] = useState<string>("");
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");

  const [testPrompt, setTestPrompt] = useState<string>("帮我从二食堂带份饭，跑腿费 8 元行吗？");
  const [testReply, setTestReply] = useState<string>("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/diary", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) {
          setDiaries(json.diaries);
          setProfiles(json.profiles);
          setOrders(json.orders);
          setSelectedDiaryId(json.diaries[0]?.id ?? "");
          setSelectedOrderId(json.orders[0]?.id ?? "");
        }
      });
  }, []);

  const handleGenerateDiary = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/diary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          personality: selectedPersonality,
          orderId: selectedOrderId || undefined,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setDiaries(json.diaries);
        setSelectedDiaryId(json.diary.id);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleTestPersonalityChat = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/diary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat_sample",
          personality: selectedPersonality,
          prompt: testPrompt,
        }),
      });
      const json = await res.json();
      if (json.ok) setTestReply(json.reply);
    } finally {
      setBusy(false);
    }
  };

  if (!profiles) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        正在加载 #16 豚豚性格与日记工坊...
      </div>
    );
  }

  const activeProfile = profiles[selectedPersonality];
  const activeDiary = diaries.find((d) => d.id === selectedDiaryId) ?? diaries[0];

  return (
    <div className="space-y-5">
      {/* Compliance notice */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
        <div className="flex items-center gap-2 font-medium">
          <BookHeart className="h-4 w-4 text-amber-600" />
          <span>
            豚豚形象仅用于 SAIG #16 本题演示，不得商用。
          </span>
        </div>
        <span className="text-[11px] text-amber-800">
          3 种性格 · 3 份日记样例 · 支持 PNG 导出
        </span>
      </div>

      {/* 3 Personality Selector Cards */}
      <section className="grid gap-3.5 md:grid-cols-3">
        {(["social", "shy", "tsundere"] as PersonalityType[]).map((pid) => {
          const prof = profiles[pid];
          const active = selectedPersonality === pid;
          return (
            <button
              key={pid} aria-pressed={active}
              type="button"
              onClick={() => {
                setSelectedPersonality(pid);
                setTestReply("");
              }}
              className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-slate-900 bg-white shadow-sm ring-2 ring-slate-900/10"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <TuntunAvatarSvg personality={pid} size={52} />
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900">{prof.name}</div>
                <p className="mt-0.5 text-xs text-slate-500">{prof.tagline}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {prof.toneTraits.map((t, i) => (
                    <span
                      key={i}
                      className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Personality Consistency Live Tester */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 text-indigo-600" />
            <h2 id="voice" tabIndex={-1} className="text-sm font-semibold text-slate-900">
              性格一致性演示（当前：{activeProfile.name}）
            </h2>
          </div>
          <span className="text-xs text-slate-500">切换上方 3 种性格，观察同一场景下的说话风格差异与前后一致</span>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {activeProfile.sampleDialogues.map((dlg, idx) => (
            <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs">
              <div className="font-bold text-slate-800">场景 {idx + 1}：{dlg.scene}</div>
              <div className="mt-1 text-slate-500">对方：“{dlg.peerPrompt}”</div>
              <div className="mt-1.5 rounded-lg bg-white p-2 text-slate-800 ring-1 ring-slate-200/80">
                <strong>豚豚：</strong>
                {dlg.tuntunReply}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleTestPersonalityChat} className="mt-3 flex flex-wrap gap-2">
          <input
            type="text"
            value={testPrompt}
            onChange={(e) => setTestPrompt(e.target.value)}
            className="min-w-[240px] flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
            placeholder="输入一句话，测试当前性格的豚豚怎么回复..."
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            测试当前性格回复
          </button>
        </form>
        {testReply && (
          <div className="mt-2.5 rounded-xl border border-indigo-200 bg-indigo-50/60 px-3.5 py-2.5 text-xs text-indigo-950">
            <strong>{activeProfile.name} 回复：</strong>
            {testReply}
          </div>
        )}
      </section>

      {/* Diary Generator + Shareable Diary Card */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {/* Generate from #13 live order */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-amber-600" />
              <h2 id="generate" tabIndex={-1} className="text-sm font-semibold text-slate-900">
                从沙盒订单生成日记
              </h2>
            </div>

            <label className="block">
              <span className="text-xs font-medium text-slate-600">选择要写入日记的互助订单</span>
              <select
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs"
              >
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id} · {o.title}（{formatYuan(o.amountCents)}积分 · {o.status}）
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              disabled={busy}
              onClick={handleGenerateDiary}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-amber-600 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              用「{activeProfile.name.split(" · ")[0]}」性格生成新日记
            </button>
          </div>

          {/* Diary list including 3 showcase samples */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 id="samples" tabIndex={-1} className="mb-2.5 text-xs font-bold text-slate-700">
              我的日记与样例
            </h3>
            <div className="space-y-2">
              {diaries.map((d) => {
                const isSel = activeDiary?.id === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDiaryId(d.id)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition ${
                      isSel
                        ? "border-slate-900 bg-slate-50"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <TuntunAvatarSvg personality={d.personality} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate font-bold text-slate-900">{d.title}</span>
                        {d.isSample && (
                          <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                            样例
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {d.tuntunName} · {profiles[d.personality].name.split(" · ")[0]} · {d.moodTag}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 7 cols: Illustrated Diary Preview + 1-click PNG Share */}
        <div className="lg:col-span-7">
          {activeDiary && (
            <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-amber-50/70 via-white to-sky-50/70 p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
                <div className="flex items-center gap-3">
                  <TuntunAvatarSvg personality={activeDiary.personality} size={56} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-slate-900">
                        {activeDiary.tuntunName}的互助日记
                      </span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200">
                        {activeDiary.moodTag}
                      </span>
                      {activeDiary.linkedOrderId && (
                        <span className="rounded-md bg-sky-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-800">
                          关联 {activeDiary.linkedOrderId}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {activeDiary.dateLabel} · 主人：{activeDiary.ownerName} · 合作豚豚：
                      {activeDiary.peerName}（{activeDiary.peerTuntunName}）
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    exportDiarySharePng(activeDiary, profiles[activeDiary.personality])
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  一键导出高清 PNG 分享图
                </button>
              </div>

              <h3 className="mt-4 text-lg font-bold text-slate-900">{activeDiary.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                {activeDiary.diaryBody}
              </p>

              <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white/90 p-4">
                <div className="mb-2 text-xs font-bold text-slate-800">
                  📝 两只豚豚商量与执行过程回放
                </div>
                <ol className="space-y-2">
                  {activeDiary.negotiationSteps.map((st, idx) => (
                    <li key={idx} className="flex gap-2.5 text-xs">
                      <span className="shrink-0 font-mono font-bold text-indigo-600">
                        {st.time}
                      </span>
                      <div>
                        <strong className="text-slate-800">{st.speaker}：</strong>
                        <span className="text-slate-600">{st.summary}</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <blockquote className="mt-4 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-medium italic text-amber-200">
                {activeDiary.closingQuote}
              </blockquote>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
