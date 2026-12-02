"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartTopping = { id: number; name: string; price: number };
export type CartItem = { key: string; menuId: number; name: string; price: number; qty: number; toppings: CartTopping[] };
export type NewItem = Omit<CartItem, "key" | "qty">;

type Ctx = {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (i: NewItem, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  replace: (items: (NewItem & { qty?: number })[]) => void;
  clear: () => void;
};

const CartCtx = createContext<Ctx | null>(null);
const KEY = "sb_cart_v1";
export const unit = (i: { price: number; toppings: CartTopping[] }) => i.price + i.toppings.reduce((a, t) => a + t.price, 0);
const keyOf = (i: NewItem) => `${i.menuId}:${i.toppings.map((t) => t.id).sort((a, b) => a - b).join(",")}`;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items, ready]);

  const add = useCallback((i: NewItem, qty = 1) => {
    setItems((cur) => {
      const key = keyOf(i);
      const f = cur.find((x) => x.key === key);
      if (f) return cur.map((x) => (x.key === key ? { ...x, qty: Math.min(20, x.qty + qty) } : x));
      return [...cur, { ...i, key, qty }];
    });
  }, []);
  const setQty = useCallback(
    (key: string, qty: number) =>
      setItems((cur) => (qty <= 0 ? cur.filter((x) => x.key !== key) : cur.map((x) => (x.key === key ? { ...x, qty: Math.min(20, qty) } : x)))),
    [],
  );
  const remove = useCallback((key: string) => setItems((cur) => cur.filter((x) => x.key !== key)), []);
  const replace = useCallback((list: (NewItem & { qty?: number })[]) => {
    setItems(list.map((i) => ({ ...i, key: keyOf(i), qty: i.qty ?? 1 })));
  }, []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<Ctx>(
    () => ({
      items,
      ready,
      count: items.reduce((a, i) => a + i.qty, 0),
      subtotal: items.reduce((a, i) => a + unit(i) * i.qty, 0),
      add,
      setQty,
      remove,
      replace,
      clear,
    }),
    [items, ready, add, setQty, remove, replace, clear],
  );
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart harus di dalam CartProvider");
  return c;
}
