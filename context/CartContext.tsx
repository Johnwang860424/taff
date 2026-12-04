"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { isDateExpired, type Category } from "@/lib/menu-utils";

export type CartItem = {
  name: string;
  price: number;
  img: string;
  category: Category;
  flavor: string;
  pickupDate: string;
  quantity: number;
};

/** 購物車明細的識別：同品項同口味但不同取貨日視為不同明細 */
export type CartLine = Pick<CartItem, "name" | "flavor" | "pickupDate">;

export const cartItemKey = ({ name, flavor, pickupDate }: CartLine) =>
  `${name}::${flavor}::${pickupDate}`;

const sameLine = (a: CartLine, b: CartLine) => cartItemKey(a) === cartItemKey(b);

type CartContextType = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (line: CartLine) => void;
  /** 數量 <= 0 時移除該明細 */
  updateQuantity: (line: CartLine, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
};

const CART_STORAGE_KEY = "taff_cart";

/** 讀取 localStorage 的購物車，丟掉取貨日已過的明細 */
const loadCart = (): CartItem[] => {
  try {
    const parsed: CartItem[] = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "[]");
    return parsed.filter((item) => !isDateExpired(item.pickupDate));
  } catch {
    return [];
  }
};

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() =>
    typeof window === "undefined" ? [] : loadCart(),
  );

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">) =>
      setItems((prev) =>
        prev.some((i) => sameLine(i, item))
          ? prev.map((i) => (sameLine(i, item) ? { ...i, quantity: i.quantity + 1 } : i))
          : [...prev, { ...item, quantity: 1 }],
      ),
    [],
  );

  const updateQuantity = useCallback(
    (line: CartLine, quantity: number) =>
      setItems((prev) =>
        quantity <= 0
          ? prev.filter((i) => !sameLine(i, line))
          : prev.map((i) => (sameLine(i, line) ? { ...i, quantity } : i)),
      ),
    [],
  );

  const removeItem = useCallback((line: CartLine) => updateQuantity(line, 0), [updateQuantity]);
  const clearCart = useCallback(() => setItems([]), []);

  return (
    <CartContext
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
        totalPrice: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      }}
    >
      {children}
    </CartContext>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
