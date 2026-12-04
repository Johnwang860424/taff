import type { Tx } from "@/lib/db";
import { isDateExpired } from "@/lib/menu-utils";
import type { OrderItem } from "./validation";

/** 已對應到資料庫口味的品項；單價與商品類型一律以資料庫為準，不信任前端送來的值 */
export interface ResolvedOrderItem extends OrderItem {
  variantId: number;
  unitPrice: number;
  productType: "限自取" | "可宅配";
}

export type CheckResult =
  | { ok: true; resolved: ResolvedOrderItem[] }
  | { ok: false; title: string; messages: string[] };

interface VariantLookupRow {
  id: number;
  price: number;
  product_name: string;
  flavor_name: string;
  category: string;
}

const label = (item: OrderItem) => `${item.name}（${item.flavor}）`;

/**
 * 在交易內驗證購物車：品項是否存在、價格是否變動、取貨日是否已過、庫存是否足夠。
 * 會以 FOR UPDATE 鎖住相關庫存列，直到交易結束 —— 併發下單不會把同一份庫存賣兩次。
 */
export async function checkOrder(tx: Tx, items: OrderItem[]): Promise<CheckResult> {
  // 1. 一次查出所有 (品名, 口味) 對應的口味資料
  const { rows: variants } = await tx.query<VariantLookupRow>(
    `SELECT v.id, v.price, p.name AS product_name, v.flavor_name, p.category
     FROM variants v
     JOIN products p ON p.id = v.product_id
     WHERE (p.name, v.flavor_name) IN (SELECT * FROM unnest($1::text[], $2::text[]))`,
    [items.map((i) => i.name), items.map((i) => i.flavor)],
  );
  const variantByKey = new Map(variants.map((v) => [`${v.product_name}::${v.flavor_name}`, v]));

  const cartProblems: string[] = [];
  const resolved: ResolvedOrderItem[] = [];
  for (const item of items) {
    const variant = variantByKey.get(`${item.name}::${item.flavor}`);
    if (!variant) {
      cartProblems.push(`${label(item)} 已下架，請從購物車移除`);
      continue;
    }
    if (variant.price !== item.price) {
      cartProblems.push(`${label(item)} 價格已更新為 $${variant.price}，請移除後重新加入購物車`);
      continue;
    }
    if (isDateExpired(item.pickupDate)) {
      cartProblems.push(`${label(item)} 的日期 ${item.pickupDate} 已過，請重新選擇日期`);
      continue;
    }
    resolved.push({
      ...item,
      variantId: variant.id,
      unitPrice: variant.price,
      productType: variant.category === "自取" ? "限自取" : "可宅配",
    });
  }
  if (cartProblems.length > 0) {
    return { ok: false, title: "購物車內容已變動", messages: cartProblems };
  }

  // 2. 同一口味 + 日期的多筆需求加總
  const required = new Map<string, { item: ResolvedOrderItem; qty: number }>();
  for (const item of resolved) {
    const key = `${item.variantId}_${item.pickupDate}`;
    const entry = required.get(key);
    if (entry) entry.qty += item.quantity;
    else required.set(key, { item, qty: item.quantity });
  }

  // 3. 鎖住相關庫存列並比對
  const entries = [...required.values()];
  const { rows: stockRows } = await tx.query<{ variant_id: number; date: string; stock: number }>(
    `SELECT variant_id, date, stock FROM inventory
     WHERE (variant_id, date) IN (SELECT * FROM unnest($1::int[], $2::text[]))
     ORDER BY variant_id, date
     FOR UPDATE`,
    [entries.map((e) => e.item.variantId), entries.map((e) => e.item.pickupDate)],
  );
  const stockByKey = new Map(stockRows.map((r) => [`${r.variant_id}_${r.date}`, r.stock]));

  const insufficient: string[] = [];
  for (const { item, qty } of entries) {
    const stock = stockByKey.get(`${item.variantId}_${item.pickupDate}`) ?? 0;
    if (stock < qty) {
      insufficient.push(`${label(item)}${item.pickupDate}：庫存剩 ${stock}，需求 ${qty}`);
    }
  }
  if (insufficient.length > 0) {
    return { ok: false, title: "庫存不足", messages: insufficient };
  }

  return { ok: true, resolved };
}
