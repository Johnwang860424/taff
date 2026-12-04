"use client";

import type { MenuItemSelection } from "@/hooks/useMenuItemSelection";
import { AddToCartContent } from "./AddToCartModal";

/* 桌機版置中對話框（backdrop + 460px 卡片） */
const AddToCartDialog = ({ selection }: { selection: MenuItemSelection }) => {
  const { isOpen, close } = selection;
  return (
    <div
      className={`fixed inset-0 z-50 bg-[rgba(43,36,30,.4)] flex items-center justify-center p-6 transition-opacity duration-200 ${
        isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
      onClick={close}
    >
      <div
        className={`w-[460px] max-w-full max-h-[88vh] overflow-y-auto bg-background rounded-lg p-[34px] shadow-[0_24px_70px_rgba(43,36,30,.28)] transition-all duration-200 ${
          isOpen ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <AddToCartContent selection={selection} confirmClassName="mt-[26px] tracking-[0.03em]" />
      </div>
    </div>
  );
};

export default AddToCartDialog;
