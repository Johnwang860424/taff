import { NextResponse } from "next/server";
import { withTransaction } from "@/lib/db";
import { orderBodySchema } from "@/lib/order/validation";
import { checkOrder } from "@/lib/order/inventory";
import { writeOrder } from "@/lib/order/repository";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = orderBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    const { form, deliveryMethod, items } = parsed.data;

    // 驗證 (鎖庫存列) + 寫入訂單 + 扣庫存在同一個交易內完成
    const result = await withTransaction(async (tx) => {
      const check = await checkOrder(tx, items);
      if (!check.ok) return check;
      await writeOrder(tx, form, deliveryMethod, check.resolved);
      return check;
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.title, items: result.messages }, { status: 409 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Order submit error", error);

    return NextResponse.json(
      {
        error: "Failed to submit order",
        detail: process.env.NODE_ENV === "development" ? (error as Error)?.message : undefined,
      },
      { status: 500 },
    );
  }
}
