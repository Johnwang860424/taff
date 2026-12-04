import { unstable_cache } from "next/cache";
import { query } from "@/lib/db";
export type { FlavorSchedule, MenuItem, MenuData } from "./menu-utils";
export { isDateExpired, getPriceDisplay } from "./menu-utils";
import { getTaipeiToday } from "./menu-utils";
import type { FlavorSchedule, MenuData, MenuItem } from "@/lib/menu-utils";

// ── 資料列 ────────────────────────────────────────────────────

interface ProductRow {
  id: number;
  name: string;
  image_url: string;
  description: string;
  category: string; // "宅配" | "自取"
}

interface VariantRow {
  id: number;
  product_id: number;
  flavor_name: string;
  price: number;
}

interface InventoryRow {
  variant_id: number;
  date: string;
  stock: number;
}

// ── 組裝 MenuData ──────────────────────────────────────────────

const buildMenuData = (
  products: ProductRow[],
  variants: VariantRow[],
  inventory: InventoryRow[],
): MenuData => {
  const shippableItems: MenuItem[] = [];
  const pickupOnlyItems: MenuItem[] = [];

  for (const product of products) {
    if (!product.id || !product.name) continue;

    const flavorSchedules: FlavorSchedule[] = variants
      .filter((v) => v.product_id === product.id && v.flavor_name)
      .map((variant) => ({
        flavor: [variant.flavor_name],
        price: variant.price,
        dates: inventory
          .filter((inv) => inv.variant_id === variant.id)
          .map((inv) => inv.date),
      }));

    const menuItem: MenuItem = {
      name: product.name,
      img: product.image_url,
      description: product.description ?? "",
      flavorSchedules,
    };

    if (product.category === "宅配") {
      shippableItems.push(menuItem);
    } else if (product.category === "自取") {
      pickupOnlyItems.push(menuItem);
    }
  }

  return { shippableItems, pickupOnlyItems };
};

// ── 靜態資料快取（Products + Variants）────────────────────────
// 後台新增/修改/刪除品項時會呼叫 /api/revalidate (tag "menu") 讓這份快取失效。

const getStaticData = unstable_cache(
  async () => {
    const [products, variants] = await Promise.all([
      query<ProductRow>(
        "SELECT id, name, image_url, description, category FROM products ORDER BY created_at, id",
      ),
      query<VariantRow>("SELECT id, product_id, flavor_name, price FROM variants ORDER BY id"),
    ]);
    return { products, variants };
  },
  ["menu-static-cache-v2"],
  { revalidate: false, tags: ["menu"] },
);

// ── 對外 API：每次請求都取得即時庫存 ──────────────────────────

export const getMenuData = async (): Promise<MenuData> => {
  // 只取今天 (台灣時區) 以後、還有庫存的日期
  const [staticData, inventory] = await Promise.all([
    getStaticData(),
    query<InventoryRow>(
      "SELECT variant_id, date, stock FROM inventory WHERE stock > 0 AND date >= $1 ORDER BY date",
      [getTaipeiToday()],
    ),
  ]);

  return buildMenuData(staticData.products, staticData.variants, inventory);
};
