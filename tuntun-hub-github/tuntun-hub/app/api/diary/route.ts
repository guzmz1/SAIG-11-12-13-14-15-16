import { NextResponse } from "next/server";
import { loadDatabase, saveDatabase } from "@/lib/db";
import {
  generateDiaryFromOrder,
  PERSONALITY_PROFILES,
  replyInPersonality,
} from "@/lib/diary-generator";
import type { PersonalityType } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = loadDatabase();
  return NextResponse.json({
    ok: true,
    diaries: db.diaries,
    profiles: PERSONALITY_PROFILES,
    orders: db.escrowOrders.map((o) => ({
      id: o.id,
      title: o.title,
      status: o.status,
      amountCents: o.amountCents,
    })),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: string;
      personality?: PersonalityType;
      orderId?: string;
      customSummary?: string;
      prompt?: string;
    };
    const db = loadDatabase();
    const personality: PersonalityType =
      body.personality === "shy" || body.personality === "tsundere"
        ? body.personality
        : "social";

    if (body.action === "generate") {
      const diary = generateDiaryFromOrder(db, {
        personality,
        orderId: body.orderId,
        customSummary: body.customSummary,
      });
      saveDatabase(db);
      return NextResponse.json({
        ok: true,
        diary,
        diaries: db.diaries,
      });
    }

    if (body.action === "chat_sample") {
      const reply = replyInPersonality(personality, body.prompt ?? "帮我带一份饭吧");
      return NextResponse.json({ ok: true, personality, reply });
    }

    return NextResponse.json({ ok: false, error: "未知日记操作" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "日记生成失败" },
      { status: 400 }
    );
  }
}
