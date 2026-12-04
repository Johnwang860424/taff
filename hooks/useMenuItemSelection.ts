"use client";

import { useState } from "react";
import { isDateExpired, type Category, type MenuItem } from "@/lib/menu-utils";
import { useCart } from "@/context/CartContext";

const uniqueFlavors = (item: MenuItem) => [...new Set(item.flavorSchedules.map((fs) => fs.flavor))];

/** 加入購物車流程：開啟品項 → 選口味 → 選取貨日 → 確認加入 */
export function useMenuItemSelection() {
  const { addItem } = useCart();
  // 關閉時保留 selected，讓面板淡出動畫期間內容不會消失
  const [selected, setSelected] = useState<{ item: MenuItem; category: Category } | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [flavor, setFlavor] = useState("");
  const [pickupDate, setPickupDate] = useState("");

  const schedule = selected?.item.flavorSchedules.find((fs) => fs.flavor === flavor);

  const open = (item: MenuItem, category: Category) => {
    const flavors = uniqueFlavors(item);
    setSelected({ item, category });
    setFlavor(flavors.length === 1 ? flavors[0] : "");
    setPickupDate("");
    setIsOpen(true);
  };

  const close = () => setIsOpen(false);

  const selectFlavor = (value: string) => {
    setFlavor(value);
    setPickupDate("");
  };

  const confirm = () => {
    if (!selected || !schedule || !pickupDate) return;
    addItem({
      name: selected.item.name,
      price: schedule.price,
      img: selected.item.img,
      category: selected.category,
      flavor,
      pickupDate,
    });
    close();
  };

  return {
    item: selected?.item ?? null,
    isOpen,
    flavor,
    pickupDate,
    flavorOptions: selected ? uniqueFlavors(selected.item) : [],
    /** 選定口味的單價；尚未選口味為 null */
    price: schedule?.price ?? null,
    /** 選定口味尚未過期的取貨日 */
    dates: (schedule?.dates ?? []).filter((d) => !isDateExpired(d)),
    canConfirm: !!(schedule && pickupDate),
    open,
    close,
    selectFlavor,
    selectDate: setPickupDate,
    confirm,
  };
}

export type MenuItemSelection = ReturnType<typeof useMenuItemSelection>;
