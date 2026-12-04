import type { Tx } from "@/lib/db";
import { SOCIAL_PLATFORMS } from "@/lib/social";
import type { DeliveryMethod, OrderForm } from "./validation";
import type { ResolvedOrderItem } from "./inventory";

const DELIVERY_LABELS: Record<DeliveryMethod, string> = { pickup: "自取", shippable: "宅配" };

/**
 * 寫入訂單主表 + 明細，並扣減對應庫存。
 * 必須在 checkOrder() 的同一個交易內呼叫 (庫存列已被鎖住且確認足夠)。
 */
export async function writeOrder(
  tx: Tx,
  form: OrderForm,
  deliveryMethod: DeliveryMethod,
  items: ResolvedOrderItem[],
): Promise<number> {
  const socialUrl = form.socialUsername
    ? SOCIAL_PLATFORMS[form.socialPlatform].profileUrl(form.socialUsername)
    : "";
  const totalAmount = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const { rows } = await tx.query<{ id: number }>(
    `INSERT INTO orders (name, phone, social_account, address, delivery_method, total_amount, note)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [form.name, form.phone, socialUrl, form.address, DELIVERY_LABELS[deliveryMethod], totalAmount, form.note],
  );
  const orderId = rows[0].id;

  for (const item of items) {
    await tx.query(
      `INSERT INTO order_items (order_id, variant_id, product_type, product_name, flavor_name, pickup_date, quantity, unit_price, subtotal)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        orderId,
        item.variantId,
        item.productType,
        item.name,
        item.flavor,
        item.pickupDate,
        item.quantity,
        item.unitPrice,
        item.unitPrice * item.quantity,
      ],
    );
    await tx.query("UPDATE inventory SET stock = stock - $1 WHERE variant_id = $2 AND date = $3", [
      item.quantity,
      item.variantId,
      item.pickupDate,
    ]);
  }

  return orderId;
}
