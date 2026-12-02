"use client";

import { useRouter } from "next/navigation";
import { useCart, type NewItem } from "./CartProvider";

export function ReorderButton({ items }: { items: (NewItem & { qty: number })[] }) {
  const { replace } = useCart();
  const router = useRouter();
  return (
    <button
      disabled={items.length === 0}
      className="btn-primary !py-1.5"
      onClick={() => {
        replace(items);
        router.push("/keranjang");
      }}
    >
      {items.length ? "Pesan ulang" : "Menu habis"}
    </button>
  );
}
