import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/app/actions";
import { CartLink } from "./CartLink";

export async function Navbar() {
  const s = await getSession();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-extrabold">
          <span aria-hidden className="grid h-8 w-8 place-items-center rounded-lg bg-toast text-base">🍞</span>
          SafeBread
        </Link>
        <nav className="ml-auto flex items-center gap-1 text-sm font-medium">
          <Link href="/menu" className="rounded-lg px-3 py-2 hover:bg-toast-tint">Menu</Link>
          {s?.role === "PEMBELI" && <Link href="/pesanan" className="rounded-lg px-3 py-2 hover:bg-toast-tint">Pesanan</Link>}
          {s?.role === "ADMIN" && <Link href="/admin" className="rounded-lg bg-ink px-3 py-2 text-white">Admin</Link>}
          {s?.role !== "ADMIN" && <CartLink />}
          {s ? (
            <form action={logoutAction}>
              <button className="rounded-lg px-3 py-2 text-stone-600 hover:bg-toast-tint">Keluar</button>
            </form>
          ) : (
            <Link href="/login" className="btn-primary !py-2">Masuk</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
