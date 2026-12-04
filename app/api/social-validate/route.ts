import { NextResponse } from "next/server";
import { SOCIAL_PLATFORMS, isSocialPlatform } from "@/lib/social";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

/**
 * GET: 盡力檢查社群帳號是否存在 → { exists: true | false | null }。
 * null = 無法判斷 (403、轉址、逾時…)，前台遇到 null 不阻擋下單。
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const platform = searchParams.get("platform");
  const username = searchParams.get("username");

  if (!platform || !username) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 });
  }
  if (!isSocialPlatform(platform)) {
    return NextResponse.json({ error: "Invalid platform" }, { status: 400 });
  }

  const url = SOCIAL_PLATFORMS[platform].profileUrl(encodeURIComponent(username.replace(/^@/, "")));
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": BROWSER_UA, Accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });
    const exists = res.status === 200 ? true : res.status === 404 ? false : null;
    return NextResponse.json({ exists });
  } catch {
    return NextResponse.json({ exists: null });
  }
}
