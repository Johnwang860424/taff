/** 前台的品項分類：可宅配 / 限自取 (對應資料庫 products.category 的 宅配 / 自取) */
export type Category = "shippable" | "pickupOnly";

export const CATEGORY_LABELS: Record<Category, string> = {
  shippable: "可宅配",
  pickupOnly: "限自取",
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];

/** 一個口味的價格與可選日期 */
export interface FlavorSchedule {
  flavor: string;
  price: number;
  dates: string[];
}

export interface MenuItem {
  name: string;
  img: string;
  description: string;
  flavorSchedules: FlavorSchedule[];
}

export type MenuData = Record<Category, MenuItem[]>;

/**
 * 台灣時區的今天 (YYYY-MM-DD)。
 * 伺服器 (Vercel) 跑在 UTC、瀏覽器跑在使用者時區，統一以店家時區判斷日期才不會差一天。
 */
export const getTaipeiToday = (): string =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

/** 取貨日期 (YYYY-MM-DD) 是否已過 (以台灣時區的今天為準，今天仍可選) */
export const isDateExpired = (dateStr: string): boolean => dateStr < getTaipeiToday();

export const getPriceDisplay = (item: MenuItem): string => {
  const prices = item.flavorSchedules.map((fs) => fs.price).filter((p) => p > 0);
  if (prices.length === 0) return "$ —";
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? `$ ${min}` : `$${min} 起`;
};
