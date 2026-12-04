"use client";

import { X } from "lucide-react";
import { getPriceDisplay } from "@/lib/menu-utils";
import type { MenuItemSelection } from "@/hooks/useMenuItemSelection";

const chipClass = (active: boolean) =>
  `px-4 py-2.5 rounded-soft border text-sm transition-colors ${
    active
      ? "bg-primary border-primary text-on-primary"
      : "bg-transparent border-ghost-line text-on-surface hover:border-primary"
  }`;

const Hint = ({ children }: { children: string }) => (
  <p className="text-sm text-on-surface-variant/70">{children}</p>
);

/** 一排可單選的選項；沒有選項時顯示 empty 提示 */
const ChoiceList = ({
  options,
  selected,
  onSelect,
  empty,
}: {
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
  empty: string;
}) => (
  <div className="flex flex-wrap gap-[9px]">
    {options.length > 0 ? (
      options.map((option) => (
        <button key={option} onClick={() => onSelect(option)} className={chipClass(selected === option)}>
          {option}
        </button>
      ))
    ) : (
      <Hint>{empty}</Hint>
    )}
  </div>
);

/**
 * 加入購物車面板內容 (標題、口味、取貨日、確認按鈕)。
 * 手機 AddToCartSheet 與桌機 AddToCartDialog 共用，confirmClassName 只調整兩者的間距/字距。
 */
export const AddToCartContent = ({
  selection,
  confirmClassName,
}: {
  selection: MenuItemSelection;
  confirmClassName: string;
}) => {
  const { item, price, flavor, flavorOptions, dates, pickupDate, canConfirm } = selection;
  if (!item) return null;

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-[23px] text-on-surface">{item.name}</h3>
          <p className="mt-1.5 text-[15px] text-primary">
            {price !== null ? `$ ${price}` : getPriceDisplay(item)}
          </p>
        </div>
        <button
          onClick={selection.close}
          className="h-[34px] w-[34px] flex-none rounded-soft border border-ghost-line flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-outline transition-colors"
          aria-label="關閉"
        >
          <X size={16} strokeWidth={1.4} />
        </button>
      </div>

      <p className="mt-[22px] mb-2.5 text-[13px] text-on-surface-variant">選擇口味</p>
      <ChoiceList
        options={flavorOptions}
        selected={flavor}
        onSelect={selection.selectFlavor}
        empty="此商品尚未設定口味"
      />

      <p className="mt-5 mb-2.5 text-[13px] text-on-surface-variant">取貨 / 出貨日</p>
      {flavor ? (
        <ChoiceList
          options={dates}
          selected={pickupDate}
          onSelect={selection.selectDate}
          empty="此口味目前無可取貨日期"
        />
      ) : (
        <Hint>請先選擇口味</Hint>
      )}

      <button
        onClick={selection.confirm}
        disabled={!canConfirm}
        className={`w-full rounded-soft py-4 text-[15px] font-medium transition-all ${confirmClassName} ${
          canConfirm
            ? "bg-primary text-on-primary hover:bg-primary-dark active:scale-[0.99]"
            : "bg-ghost-line text-outline cursor-not-allowed"
        }`}
      >
        {canConfirm ? "加入購物車" : "請選擇口味與日期"}
      </button>
    </>
  );
};
