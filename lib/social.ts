/**
 * 支援的社群平台 (前台表單、訂單寫入、帳號存在檢查共用)。
 * 新增平台只要在這裡加一筆設定 (以及 SocialPlatformSelect 的圖示)。
 */
export const SOCIAL_PLATFORM_IDS = ["instagram", "facebook"] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORM_IDS)[number];

interface PlatformSpec {
  label: string;
  /** 個人主頁網址 */
  profileUrl: (username: string) => string;
  /** 從貼上的個人主頁網址中擷取帳號 */
  urlPattern: RegExp;
  /** 合法的帳號格式 */
  usernamePattern: RegExp;
}

export const SOCIAL_PLATFORMS: Record<SocialPlatform, PlatformSpec> = {
  instagram: {
    label: "Instagram",
    profileUrl: (username) => `https://www.instagram.com/${username}`,
    urlPattern: /instagram\.com\/([a-zA-Z0-9._]{1,30})/,
    usernamePattern: /^[a-zA-Z0-9._]{1,30}$/,
  },
  facebook: {
    label: "Facebook",
    profileUrl: (username) => `https://www.facebook.com/${username}`,
    urlPattern: /(?:facebook\.com|fb\.com)\/(?!profile\.php)([a-zA-Z0-9.]{1,50})/,
    usernamePattern: /^[a-zA-Z0-9.]{5,50}$/,
  },
};

export const isSocialPlatform = (value: unknown): value is SocialPlatform =>
  SOCIAL_PLATFORM_IDS.includes(value as SocialPlatform);

/** 使用者輸入 (帳號、@帳號或個人主頁網址) → 帳號名稱 */
export const extractUsername = (platform: SocialPlatform, raw: string): string => {
  const trimmed = raw.trim();
  return trimmed.match(SOCIAL_PLATFORMS[platform].urlPattern)?.[1] ?? trimmed.replace(/^@/, "");
};
