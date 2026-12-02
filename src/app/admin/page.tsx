import Link from "next/link";
import { db } from "@/lib/db";
import { orderCode, rupiah } from "@/lib/format";
import { AutoRefresh } from "@/components/AutoRefresh";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  // Awal hari ini menurut WIB (UTC+7), dihitung murni dari waktu UTC sehingga sama di komputer lokal maupun Vercel.
  const WIB = 7 * 60 * 60 * 1000;
  const DAY = 24 * 60 * 60 * 1000;
  const start = new Date(Math.floor((Date.now() + WIB) / DAY) * DAY - WIB);

  const [pending, today, revenue, rating, reviews, users] = await Promise.all([
    db.order.count({ where: { status: "MENUNGGU" } }),
    db.order.count({ where: { createdAt: { gte: start }, status: { not: "DIBATALKAN" } } }),
    db.order.aggregate({ _sum: { total: true }, where: { status: "SELESAI" } }),
    db.review.aggregate({ _avg: { rating: true }, _count: true }),
    db.review.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { order: true, user: true } }),
    db.user.count({ where: { role: "PEMBELI" } }),
  ]);

  const stats = [
    ["Menunggu konfirmasi", String(pending)],
    ["Pesanan hari ini", String(today)],
    ["Pendapatan (selesai)", rupiah(revenue._sum.total ?? 0)],
    ["Rating rata-rata", rating._count ? `${(rating._avg.rating ?? 0).toFixed(1)} / 5` : "—"],
    ["Pembeli terdaftar", String(users)],
  ];

  return (
    <div className="space-y-6">
      <AutoRefresh active every={15000} />
      <h1 className="text-3xl font-extrabold">Ringkasan</h1>
      {pending > 0 && (
        <Link href="/admin/pesanan?status=MENUNGGU" className="btn-primary w-full !py-3 sm:w-auto">
          {pending} pesanan menunggu konfirmasi
        </Link>
      )}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map(([k, v]) => (
          <div key={k} className="card p-4">
            <p className="text-sm text-stone-600">{k}</p>
            <p className="mt-1 font-display text-2xl font-extrabold">{v}</p>
          </div>
        ))}
      </div>
      <section>
        <h2 className="mb-2 text-xl font-bold">Ulasan terbaru</h2>
        <div className="space-y-2">
          {reviews.map((r) => (
            <div key={r.id} className="card flex flex-wrap items-start justify-between gap-2 p-3 text-sm">
              <div>
                <p className="font-semibold">{r.user.name} · {orderCode(r.orderId)} · {"★".repeat(r.rating)}</p>
                {r.comment && <p className="text-stone-600">{r.comment}</p>}
              </div>
              {r.cold && <span className="chip bg-orange-100 text-berry">Roti dingin</span>}
            </div>
          ))}
          {reviews.length === 0 && <p className="text-stone-500">Belum ada ulasan.</p>}
        </div>
      </section>
    </div>
  );
}
