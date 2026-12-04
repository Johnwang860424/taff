import { unstable_cache } from "next/cache";
import { query } from "@/lib/db";
import { getTaipeiToday, type Category, type MenuData } from "@/lib/menu-utils";

/** 資料庫 products.category → 前台分類 */
const CATEGORY_BY_DB: Record<string, Category> = { 宅配: "shippable", 自取: "pickupOnly" };

interface ProductRow {
  id: number;
  name: string;
  img: string;
  description: string;
  category: string;
}

interface VariantRow {
  id: number;
  productId: number;
  flavor: string;
  price: number;
}

interface InventoryRow {
  variantId: number;
  date: string;
}

/**
 * 品項 + 口味 (不含庫存) 的快取。
 * 後台新增/修改/刪除品項時會呼叫 /api/revalidate (tag "menu") 讓這份快取失效。
 */
const getCatalog = unstable_cache(
  async () => {
    const [products, variants] = await Promise.all([
      query<ProductRow>(
        "SELECT id, name, image_url AS img, description, category FROM products ORDER BY created_at, id",
      ),
      query<VariantRow>(
        `SELECT id, product_id AS "productId", flavor_name AS flavor, price FROM variants ORDER BY id`,
      ),
    ]);
    return { products, variants };
  },
  ["menu-static-cache-v3"],
  { revalidate: false, tags: ["menu"] },
);

/** 菜單資料：品項走快取，庫存每次請求即時讀取 (只取台灣時區今天以後、還有庫存的日期) */
export async function getMenuData(): Promise<MenuData> {
  const [{ products, variants }, inventory] = await Promise.all([
    getCatalog(),
    query<InventoryRow>(
      `SELECT variant_id AS "variantId", date FROM inventory WHERE stock > 0 AND date >= $1 ORDER BY date`,
      [getTaipeiToday()],
    ),
  ]);

  const menu: MenuData = { shippable: [], pickupOnly: [] };
  for (const product of products) {
    const category = CATEGORY_BY_DB[product.category];
    if (!category || !product.name) continue;
    menu[category].push({
      name: product.name,
      img: product.img,
      description: product.description ?? "",
      flavorSchedules: variants
        .filter((v) => v.productId === product.id && v.flavor)
        .map((v) => ({
          flavor: v.flavor,
          price: v.price,
          dates: inventory.filter((inv) => inv.variantId === v.id).map((inv) => inv.date),
        })),
    });
  }
  return menu;
}
