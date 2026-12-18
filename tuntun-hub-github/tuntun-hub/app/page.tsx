"use client";

import React, { useCallback, useEffect, useState } from "react";
import { HubShell, type HubTabId } from "@/components/HubShell";
import {
  EscrowWorkbench,
  type EscrowPrefillDraft,
  type EscrowStatePayload,
} from "@/components/EscrowWorkbench";
import { CreditWorkbench } from "@/components/CreditWorkbench";
import { MatchWorkbench } from "@/components/MatchWorkbench";
import { PrivacyWorkbench } from "@/components/PrivacyWorkbench";
import { DiaryWorkbench } from "@/components/DiaryWorkbench";
import type { TaskCategory } from "@/lib/types";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<HubTabId>("escrow");
  const [data, setData] = useState<EscrowStatePayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [escrowDraft, setEscrowDraft] = useState<EscrowPrefillDraft | null>(null);

  const loadEscrowState = useCallback(async () => {
    try {
      const res = await fetch("/api/escrow/state", { cache: "no-store" });
      const json = (await res.json()) as EscrowStatePayload;
      setData(json);
    } catch {
      setError("无法加载沙盒账本数据，请刷新重试。");
    }
  }, []);

  useEffect(() => {
    loadEscrowState();
  }, [loadEscrowState]);

  const handlePrefillConsumed = useCallback(() => {
    setEscrowDraft(null);
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-sm text-rose-600">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-sm text-slate-500">
        正在初始化豚豚校园互助沙盒中枢...
      </div>
    );
  }

  return (
    <HubShell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        if (tab === "escrow") loadEscrowState();
      }}
      studentCount={data.students.length}
      historicalSeedCount={data.historicalSeedCount}
    >
      {activeTab === "escrow" && (
        <EscrowWorkbench
          data={data}
          onDataChange={setData}
          prefillDraft={escrowDraft}
          onPrefillConsumed={handlePrefillConsumed}
        />
      )}

      {activeTab === "credit" && (
        <CreditWorkbench
          onScoreSynced={loadEscrowState}
          onGoToMatch={() => setActiveTab("match")}
        />
      )}

      {activeTab === "match" && (
        <MatchWorkbench
          onHandoffToPrivacy={() => setActiveTab("privacy")}
          onHandoffToEscrow={(draft) => {
            setEscrowDraft({
              ...draft,
              category: draft.category as TaskCategory,
            });
            setActiveTab("escrow");
          }}
        />
      )}

      {activeTab === "privacy" && (
        <PrivacyWorkbench onGoToEscrow={() => setActiveTab("escrow")} />
      )}

      {activeTab === "diary" && <DiaryWorkbench />}
    </HubShell>
  );
}
