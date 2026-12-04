"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import CartBadge from "@/components/CartBadge";
import { CART_HREF, NAV_ITEMS, isActivePath } from "@/constants/nav";

const MobileTabBar = () => {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container border-t border-ghost-line pb-[env(safe-area-inset-bottom)]">
      <div className="flex h-16 px-1.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex-1 flex flex-col items-center justify-center gap-1 transition-colors ${
              isActivePath(pathname, href) ? "text-primary" : "text-outline"
            }`}
          >
            <span className="relative">
              {/* 設計稿的極細線條圖示（strokeWidth 1.4） */}
              <Icon size={23} strokeWidth={1.4} aria-hidden />
              {href === CART_HREF && <CartBadge className="-top-1 left-[calc(100%-6px)]" />}
            </span>
            <span className="text-[11px] tracking-[0.02em]">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default MobileTabBar;
