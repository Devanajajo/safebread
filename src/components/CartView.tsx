"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useFormState, useFormStatus } from "react-dom";
import { useCart, unit } from "./CartProvider";
import { cekVoucher, placeOrderAction, type State } from "@/app/actions";
import { ProofUpload } from "./ProofUpload";
import { PAYMENTS, rupiah } from "@/lib/format";

function Pay() {
  const { pending } = useFormStatus();
  return (
    <button className="btn-primary w-full !py-3 text-base" disabled={pending}>
      {pending ? "Mengirim pesanan..." : "Pesan sekarang"}
    </button>
  );
}

export function CartView({ loggedIn, phone }: { loggedIn: boolean; phone: string }) {
  const { items, ready, subtotal, setQty, remove, clear } = useCart();
  const router = useRouter();
  const [state, action] = useFormState(placeOrderAction, {} as State);
  const [pay, setPay] = useState<string>("QRIS");
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState<{ discount: number; message: string; ok: boolean } | null>(null);
  const [checking, startCheck] = useTransition();

  // Pesanan berhasil dibuat: kosongkan keranjang lalu buka halaman lacak pesanan.
  useEffect(() => {
    if (state.orderId) {
      clear();
      router.push(`/pesanan/${state.orderId}`);
    }
  }, [state.orderId, clear, router]);

  if (!ready) return <p className="py-10 text-center text-stone-500">Memuat keranjang...</p>;
  if (items.length === 0)
    return (
      <div className="card p-8 text-center">
        <p className="font-display text-xl font-bold">Keranjang masih kosong</p>
        <p className="mt-1 text-stone-600">Pilih roti bakar favoritmu dulu.</p>
        <Link href="/menu" className="btn-primary mt-4">Lihat menu</Link>
      </div>
    );

  const discount = promo?.ok ? promo.discount : 0;
  const total = subtotal - discount;
  const payload = JSON.stringify(items.map((i) => ({ menuId: i.menuId, qty: i.qty, toppingIds: i.toppings.map((t) => t.id) })));

  return (
    <div className="grid gap-6 md:grid-cols-[1.1fr_1fr]">
      <section aria-label="Isi keranjang" className="space-y-3">
        {items.map((i) => (
          <div key={i.key} className="card flex items-start gap-3 p-3">
            <div className="min-w-0 flex-1">
              <p className="font-bold">{i.name}</p>
              {i.toppings.length > 0 && <p className="text-sm text-stone-600">+ {i.toppings.map((t) => t.name).join(", ")}</p>}
              <p className="mt-1 text-sm font-semibold">{rupiah(unit(i))}</p>
            </div>
            <div className="flex items-center gap-1">
              <button aria-label="Kurangi" className="btn-ghost !h-8 !w-8 !p-0" onClick={() => setQty(i.key, i.qty - 1)}>−</button>
              <span className="w-6 text-center font-semibold">{i.qty}</span>
              <button aria-label="Tambah" className="btn-ghost !h-8 !w-8 !p-0" onClick={() => setQty(i.key, i.qty + 1)}>+</button>
            </div>
            <button onClick={() => remove(i.key)} className="text-sm text-berry underline" aria-label={`Hapus ${i.name}`}>Hapus</button>
          </div>
        ))}
        <Link href="/menu" className="btn-ghost">+ Tambah menu lain</Link>
      </section>

      <form action={action} className="card space-y-5 p-5">
        <input type="hidden" name="cart" value={payload} />
        <input type="hidden" name="voucher" value={promo?.ok ? code : ""} />

        <fieldset>
          <legend className="font-display text-lg font-bold">Bayar pakai apa?</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {PAYMENTS.map((p) => (
              <label key={p.key} className="cursor-pointer rounded-xl border border-line p-3 has-[:checked]:border-toast-deep has-[:checked]:bg-toast-tint">
                <input type="radio" name="payment" value={p.key} checked={pay === p.key} onChange={() => setPay(p.key)} className="sr-only" />
                <span className="block text-sm font-bold">{p.label}</span>
                <span className="block text-xs text-stone-600">{p.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {pay === "QRIS" && (
          <section aria-label="Pembayaran QRIS" className="space-y-3 rounded-xl border border-toast-deep bg-toast-tint/40 p-4">
            <p className="font-semibold">Scan kode QRIS ini, bayar {rupiah(total)}, lalu unggah bukti transaksinya.</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/qris.png" alt="Kode QRIS SafeBread" className="mx-auto w-full max-w-[18rem] rounded-lg bg-white" />
            <ProofUpload />
          </section>
        )}

        <fieldset className="space-y-3">
          <legend className="font-display text-lg font-bold">Antar ke mana?</legend>
          <div>
            <label className="label" htmlFor="location">Nama kos / asrama</label>
            <input id="location" name="location" required placeholder="Asrama Joseph" className="input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="room">Nomor kamar</label>
              <input id="room" name="room" required placeholder="204" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="phone">WhatsApp</label>
              <input id="phone" name="phone" required defaultValue={phone} inputMode="tel" className="input" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="note">Catatan (opsional)</label>
            <input id="note" name="note" maxLength={200} placeholder="Tidak pakai bawang" className="input" />
          </div>
        </fieldset>

        <div>
          <label className="label" htmlFor="vc">Kode voucher</label>
          <div className="flex gap-2">
            <input id="vc" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setPromo(null); }} placeholder="NUGASKENYANG" className="input" />
            <button
              type="button"
              className="btn-dark"
              disabled={!code || checking}
              onClick={() => startCheck(async () => setPromo(await cekVoucher(code, subtotal)))}
            >
              Pakai
            </button>
          </div>
          {promo && <p className={`mt-1 text-sm ${promo.ok ? "text-leaf" : "text-berry"}`}>{promo.message}</p>}
        </div>

        <dl className="space-y-1 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{rupiah(subtotal)}</dd></div>
          {discount > 0 && <div className="flex justify-between text-leaf"><dt>Voucher</dt><dd>− {rupiah(discount)}</dd></div>}
          <div className="flex justify-between"><dt>Ongkir</dt><dd className="font-semibold text-leaf">Gratis</dd></div>
          <div className="flex justify-between pt-2 font-display text-xl font-bold"><dt>Total</dt><dd>{rupiah(total)}</dd></div>
        </dl>

        {state.error && <p role="alert" className="rounded-lg bg-orange-50 px-3 py-2 text-sm text-berry">{state.error}</p>}
        {state.lihatPesanan && <Link href="/pesanan" className="btn-ghost w-full !py-2.5">Lihat pesanan saya</Link>}

        {loggedIn ? (
          <Pay />
        ) : (
          <Link href="/login?next=/keranjang" className="btn-dark w-full !py-3">Masuk untuk memesan</Link>
        )}
      </form>
    </div>
  );
}
