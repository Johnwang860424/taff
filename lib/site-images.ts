import { unstable_cache } from "next/cache";
import { query } from "@/lib/db";

/** 固定版位圖片，對應後台「前台圖片管理」頁面 (site_images.key) */
export type SiteImageKey = "home" | "brand-story" | "contact";

/**
 * 所有固定版位圖片的網址 (Vercel Blob)，以 tag "site-images" 快取。
 * 後台換圖時會呼叫 /api/revalidate 讓這份快取失效；每次上傳的網址都不同，不需要版本號。
 */
const getSiteImages = unstable_cache(
  async (): Promise<Partial<Record<SiteImageKey, string>>> => {
    const rows = await query<{ key: SiteImageKey; url: string }>(
      "SELECT key, url FROM site_images",
    );
    return Object.fromEntries(rows.map((r) => [r.key, r.url]));
  },
  ["site-images-v1"],
  { revalidate: false, tags: ["site-images"] },
);

/** 取得固定版位圖片網址；尚未上傳時回傳空字串 */
export async function getSiteImageUrl(key: SiteImageKey): Promise<string> {
  return (await getSiteImages())[key] ?? "";
}
