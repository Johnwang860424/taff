import { z } from "zod";
import { SOCIAL_PLATFORM_IDS } from "@/lib/social";

/** POST /api/order 的請求格式 (price 只用來比對是否已變價，實際金額一律以資料庫為準) */
export const orderBodySchema = z.object({
  form: z.object({
    name: z.string().min(1),
    phone: z.string().min(1),
    address: z.string(),
    note: z.string(),
    socialPlatform: z.enum(SOCIAL_PLATFORM_IDS),
    socialUsername: z.string(),
  }),
  deliveryMethod: z.enum(["pickup", "shippable"]),
  items: z
    .array(
      z.object({
        name: z.string().min(1),
        flavor: z.string().min(1),
        pickupDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        quantity: z.number().int().min(1),
        price: z.number().min(0),
      }),
    )
    .min(1),
});

export type OrderBody = z.infer<typeof orderBodySchema>;
export type OrderItem = OrderBody["items"][number];
export type OrderForm = OrderBody["form"];
export type DeliveryMethod = OrderBody["deliveryMethod"];
