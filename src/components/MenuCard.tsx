"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import { rupiah } from "@/lib/format";

type Item = { id: number; name: string; description: string; price: number; imageUrl: string | null; category: string };
type Top = { id: number; name: string; price: number };

export function MenuCard({ item, toppings }: { item: Item; toppings: Top[] }) {
  const { add } = useCart();
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const chosen = toppings.filter((t) => sel.includes(t.id));
  const total = item.price + chosen.reduce((a, t) => a + t.price, 0);

  function onAdd() {
    add({ menuId: item.id, name: item.name, price: item.price, toppings: chosen });
    setDone(true);
    setSel([]);
    setOpen(false);
    setTimeout(() => setDone(false), 1400);
  }

  return (
    <article className="card flex gap-3 p-3">
      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-toast-tint">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-4xl" aria-hidden>🍞</div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-base font-bold leading-snug">{item.name}</h3>
        <p className="line-clamp-2 text-sm text-stone-600">{item.description}</p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-display text-lg font-bold">{rupiah(item.price)}</span>
          <div className="flex gap-2">
            {toppings.length > 0 && (
              <button onClick={() => setOpen(!open)} aria-expanded={open} className="btn-ghost !px-3 !py-1.5">
                Topping
              </button>
            )}
            <button onClick={onAdd} className="btn-primary !px-3 !py-1.5">
              {done ? "Masuk ✓" : "Tambah"}
            </button>
          </div>
        </div>
        {open && (
          <fieldset className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
            <legend className="sr-only">Pilih topping</legend>
            {toppings.map((t) => {
              const on = sel.includes(t.id);
              return (
                <label
                  key={t.id}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold ${on ? "border-toast-deep bg-toast-tint" : "border-line bg-white"}`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={on}
                    onChange={() => setSel(on ? sel.filter((x) => x !== t.id) : [...sel, t.id])}
                  />
                  {t.name} +{rupiah(t.price)}
                </label>
              );
            })}
            {chosen.length > 0 && <p className="w-full text-xs text-stone-600">Harga dengan topping: {rupiah(total)}</p>}
          </fieldset>
        )}
      </div>
    </article>
  );
}
