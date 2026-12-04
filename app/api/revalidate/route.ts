import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

/** 後台可以要求失效的快取 tag：menu = 品項/口味，site-images = 首頁/品牌頁固定圖片 */
const ALLOWED_TAGS = new Set(["menu", "site-images"]);

export async function POST(request: NextRequest) {
  const secret = request.headers.get("Authorization");

  if (!process.env.ADMIN_SECRET_TOKEN || secret !== process.env.ADMIN_SECRET_TOKEN) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { tag } = await request.json();

  if (typeof tag !== "string" || !ALLOWED_TAGS.has(tag)) {
    return NextResponse.json({ message: "Invalid tag" }, { status: 400 });
  }

  // expire: 0 = 立即失效，下一個請求就拿到新資料 ("max" 會先回舊資料再背景更新)
  revalidateTag(tag, { expire: 0 });

  return NextResponse.json({ revalidated: true, tag, now: Date.now() });
}
