import Link from "next/link";
import { db } from "@/lib/db";
import { rupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [favs, promo] = await Promise.all([
    db.menuItem.findMany({ where: { available: true }, orderBy: { id: "asc" }, take: 3 }),
    db.voucher.findFirst({ where: { active: true }, orderBy: { id: "asc" } }),
  ]);

  return (
    <div className="space-y-10">
      <section className="grid items-center gap-6 rounded-3xl bg-toast px-6 py-10 md:grid-cols-[1.4fr_1fr] md:px-10">
        <div>
          <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl">
            Lapar jam 11 malam? Roti bakarnya sudah di depan kamar sebelum tugasmu ke-save.
          </h1>
          <p className="mt-4 max-w-md text-lg">Roti bakar hangat untuk mahasiswa kos dan asrama UNAI. Gratis ongkir, bayar QRIS atau tunai.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/menu" className="btn-dark !px-6 !py-3 text-base">Pesan sekarang</Link>
            <Link href="/daftar" className="btn !bg-white/70 !px-6 !py-3 text-base hover:!bg-white">Buat akun</Link>
          </div>
        </div>
        <div className="mx-auto grid aspect-square w-52 -rotate-6 place-items-center rounded-[2.5rem] bg-ink text-center text-white md:w-60">
          <div>
            <p className="font-display text-7xl font-extrabold leading-none text-toast">15–20</p>
            <p className="mt-1 text-lg font-semibold">menit sampai panas</p>
          </div>
        </div>
      </section>

      {promo && (
        <section className="card flex flex-wrap items-center justify-between gap-3 border-dashed !border-toast-deep p-5">
          <div>
            <h2 className="text-xl font-bold">Paket Begadang Nugas</h2>
            <p className="text-stone-600">Hemat {rupiah(promo.discount)} untuk belanja minimal {rupiah(promo.minOrder)}.</p>
          </div>
          <code className="rounded-lg bg-toast-tint px-4 py-2 text-lg font-bold tracking-wider text-toast-deep">{promo.code}</code>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Favorit anak kos</h2>
          <Link href="/menu" className="text-sm font-semibold text-toast-deep underline">Lihat semua menu</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {favs.map((m) => (
            <Link key={m.id} href="/menu" className="card p-4 hover:border-toast-deep">
              <p className="text-3xl" aria-hidden>🍞</p>
              <h3 className="mt-2 font-bold leading-snug">{m.name}</h3>
              <p className="mt-1 font-display text-lg font-bold">{rupiah(m.price)}</p>
            </Link>
          ))}
          {favs.length === 0 && <p className="text-stone-500">Menu belum diisi admin.</p>}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          ["Diantar ke pintu kamar", "Cukup isi nama kos atau asrama dan nomor kamar. Tanpa drop-pin ribet."],
          ["Pantau langsung", "Lihat status pesananmu dari dapur, kurir, sampai kamar."],
          ["Kurang puas? Lapor", "Roti dingin? Laporkan lewat WhatsApp, kami urus."],
        ].map(([t, d]) => (
          <div key={t} className="card p-4">
            <h3 className="font-bold">{t}</h3>
            <p className="mt-1 text-sm text-stone-600">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
