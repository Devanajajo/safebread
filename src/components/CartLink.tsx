"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

export function CartLink() {
  const { count, ready } = useCart();
  return (
    <Link href="/keranjang" className="relative rounded-lg px-3 py-2 hover:bg-toast-tint" aria-label={`Keranjang, ${count} item`}>
      Keranjang
      {ready && count > 0 && (
        <span className="ml-1.5 inline-grid h-5 min-w-5 place-items-center rounded-full bg-toast px-1 text-xs font-bold">{count}</span>
      )}
    </Link>
  );
}
