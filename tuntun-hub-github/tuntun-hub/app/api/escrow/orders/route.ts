import { NextResponse } from "next/server";
import { loadDatabase, saveDatabase } from "@/lib/db";
import { createEscrowOrder } from "@/lib/escrow-engine";
import { buildEscrowPayload } from "@/lib/escrow-payload";
import type { TaskCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      requesterId?: string;
      title?: string;
      category?: TaskCategory;
      pickupLocation?: string;
      dropoffLocation?: string;
      amountCents?: number;
      timeoutMinutes?: number;
    };

    const db = loadDatabase();
    const order = createEscrowOrder(db, {
      requesterId: body.requesterId ?? "",
      title: body.title ?? "",
      category: body.category ?? "带饭",
      pickupLocation: body.pickupLocation ?? "",
      dropoffLocation: body.dropoffLocation ?? "",
      amountCents: Number(body.amountCents ?? 0),
      timeoutMinutes: body.timeoutMinutes ? Number(body.timeoutMinutes) : undefined,
    });
    saveDatabase(db);

    return NextResponse.json({
      ok: true,
      order,
      state: buildEscrowPayload(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "创建订单失败";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
