import type { SocialPlatform } from "@/lib/social";
import type { OrderBody } from "./validation";

/** 顯示在購物車的送出錯誤 */
export type SubmitError = { title: string; items: string[] };

/** (瀏覽器端) 社群帳號是否「確定不存在」；存在或無法判斷都回 false，不阻擋送出 */
export async function isSocialAccountMissing(platform: SocialPlatform, username: string) {
  const res = await fetch(
    `/api/social-validate?platform=${platform}&username=${encodeURIComponent(username)}`,
  )
    .then((r) => r.json())
    .catch(() => ({}));
  return res.exists === false;
}

/** (瀏覽器端) 送出訂單；成功回傳 null，失敗回傳要顯示的錯誤 */
export async function postOrder(body: OrderBody): Promise<SubmitError | null> {
  const res = await fetch("/api/order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.ok) return null;

  const data = await res.json().catch(() => ({}));
  return res.status === 409
    ? {
        title: data.error ?? "庫存不足",
        items: data.items ?? ["部分品項庫存不足，請調整數量後再試。"],
      }
    : { title: "送出失敗", items: [data.detail ?? data.error ?? "送出失敗，請稍後再試。"] };
}
