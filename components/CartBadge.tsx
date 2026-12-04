"use client";

import { useCart } from "@/context/CartContext";

/** 購物車件數徽章 (超過 9 顯示 9+)；className 決定相對於圖示的位置 */
const CartBadge = ({ className }: { className: string }) => {
  const { totalItems } = useCart();
  if (totalItems <= 0) return null;
  return (
    <span
      className={`absolute min-w-4 h-4 px-1 bg-primary text-on-primary rounded-full text-[10px] font-medium flex items-center justify-center leading-none ${className}`}
    >
      {totalItems > 9 ? "9+" : totalItems}
    </span>
  );
};

export default CartBadge;
