import { Home, List, ShoppingBag, Store, type LucideIcon } from "lucide-react";

/** 站內導覽 (依手機底部 tab bar 的順序；桌機頂欄的購物車另以圖示呈現) */
export const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "首頁", icon: Home },
  { href: "/menu", label: "季節嚴選", icon: List },
  { href: "/cart", label: "購物車", icon: ShoppingBag },
  { href: "/brand", label: "品牌故事", icon: Store },
];

export const CART_HREF = "/cart";

/** 目前路徑是否落在該導覽項目下 (首頁只比對完全相同) */
export const isActivePath = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href);
