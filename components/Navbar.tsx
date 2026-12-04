"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/Logo";
import CartBadge from "@/components/CartBadge";
import { CART_HREF, NAV_ITEMS, isActivePath } from "@/constants/nav";

const DESKTOP_LINKS = NAV_ITEMS.filter((item) => item.href !== CART_HREF);

const Navbar = () => {
  const pathname = usePathname();

  return (
    <div className="sticky top-0 z-40 w-full">
      {/* 手機版頂欄：品牌識別，導覽交給底部 tab bar */}
      <header className="md:hidden flex items-center justify-between h-14 px-5 bg-background border-b border-ghost-line">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo size={26} filled className="text-primary" />
          <span className="font-serif text-lg text-on-surface">塔芙</span>
        </Link>
        <span className="font-label text-[10px] tracking-[0.22em] text-outline">TAFF DESSERT</span>
      </header>

      {/* 桌機版頂欄 */}
      <nav className="hidden md:flex items-center justify-between px-14 py-4 bg-background/90 backdrop-blur border-b border-ghost-line">
        <Link href="/" className="flex items-center gap-3">
          <Logo size={50} filled className="text-primary" />
          <span className="font-serif text-2xl text-on-surface">塔芙</span>
        </Link>

        <div className="flex items-center gap-10">
          {DESKTOP_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-[15px] tracking-[0.02em] pb-1 border-b transition-colors font-medium ${
                isActivePath(pathname, item.href)
                  ? "text-primary border-primary"
                  : "text-on-surface-variant border-transparent hover:text-primary"
              }`}
            >
              {item.label}
            </Link>
          ))}

          <Link
            href={CART_HREF}
            className="relative text-primary hover:text-primary-dark transition-colors p-1"
            aria-label="購物車"
          >
            <ShoppingBag size={22} strokeWidth={1.3} />
            <CartBadge className="-top-1 -right-1.5" />
          </Link>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
