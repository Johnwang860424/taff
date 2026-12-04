"use client";

import { useState } from "react";
import { CATEGORIES, CATEGORY_LABELS, getPriceDisplay, type Category, type MenuData } from "@/lib/menu-utils";
import { useMenuItemSelection } from "@/hooks/useMenuItemSelection";
import CoverImage from "@/components/CoverImage";
import Pill from "@/components/Pill";
import AddToCartSheet from "./AddToCartSheet";

const MenuMobile = ({ data }: { data: MenuData }) => {
  const [category, setCategory] = useState<Category>("shippable");
  const selection = useMenuItemSelection();
  const items = data[category];

  return (
    <main className="relative">
      <div className="px-page pt-6 pb-2">
        <h1 className="font-serif text-[27px] text-on-surface">季節嚴選</h1>
        <p className="mt-1.5 text-sm text-on-surface-variant">每週更新，數量有限，建議提早預訂。</p>
      </div>

      {/* 分類 pills：黏在手機頂欄之下 */}
      <div className="sticky top-14 z-10 bg-background flex gap-2.5 px-page pt-3.5 pb-1.5">
        {CATEGORIES.map((key) => (
          <Pill key={key} active={category === key} onClick={() => setCategory(key)}>
            {CATEGORY_LABELS[key]}
          </Pill>
        ))}
      </div>

      <div className="px-page pt-2 pb-6 flex flex-col gap-5">
        {items.length === 0 && (
          <p className="py-14 text-center text-sm text-on-surface-variant">
            這個分類目前沒有品項，歡迎改天再來看看。
          </p>
        )}
        {items.map((item, index) => (
          <div key={item.name} className="flex gap-[15px] items-center border-b border-ghost-line pb-5">
            <div className="relative h-[104px] w-[104px] flex-none rounded-soft overflow-hidden">
              <CoverImage src={item.img} alt={item.name} sizes="104px" priority={index < 2} placeholder />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-lg text-on-surface">{item.name}</h3>
              {item.description && (
                <p className="mt-1 text-[12.5px] leading-[1.55] text-on-surface-variant">{item.description}</p>
              )}
              <div className="flex items-center justify-between mt-2.5">
                <span className="text-[15px] text-on-surface">{getPriceDisplay(item)}</span>
                <button
                  onClick={() => selection.open(item, category)}
                  className="bg-primary text-on-primary rounded-soft px-[18px] py-2 text-[13.5px] font-medium active:scale-95 transition-transform"
                >
                  加入
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AddToCartSheet selection={selection} />
    </main>
  );
};

export default MenuMobile;
