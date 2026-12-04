"use client";

import { useRef } from "react";
import type { MenuItemSelection } from "@/hooks/useMenuItemSelection";
import { AddToCartContent } from "./AddToCartModal";

/** 下滑超過此距離 (px) 就關閉面板 */
const SWIPE_CLOSE_DISTANCE = 80;

/* 手機版底部彈出面板（backdrop + 可下滑關閉的 sheet） */
const AddToCartSheet = ({ selection }: { selection: MenuItemSelection }) => {
  const { isOpen, close } = selection;
  const touchStartY = useRef(0);
  const touchDeltaY = useRef(0);

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-[rgba(43,36,30,.4)] transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={close}
      />

      <div
        className={`fixed bottom-0 inset-x-0 z-50 bg-background rounded-t-2xl border-t border-ghost-line px-[22px] pt-2 pb-[26px] max-h-[86vh] overflow-y-auto transition-transform duration-300 ease-out ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartY.current = e.touches[0].clientY;
          touchDeltaY.current = 0;
        }}
        onTouchMove={(e) => {
          touchDeltaY.current = e.touches[0].clientY - touchStartY.current;
        }}
        onTouchEnd={() => {
          if (touchDeltaY.current > SWIPE_CLOSE_DISTANCE) close();
          touchDeltaY.current = 0;
        }}
      >
        {selection.item && (
          <div className="w-[38px] h-1 bg-ghost-line rounded-full mx-auto mt-1.5 mb-4" />
        )}
        <AddToCartContent selection={selection} confirmClassName="mt-6 tracking-[0.04em]" />
      </div>
    </>
  );
};

export default AddToCartSheet;
