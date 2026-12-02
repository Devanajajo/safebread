import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { orderCode, paymentLabel, rupiah, STATUS_LABEL } from "@/lib/format";
import { StatusChip } from "@/components/StatusChip";
import { AutoRefresh } from "@/components/AutoRefresh";
import { SubmitButton } from "@/components/SubmitButton";
import { setStatusAction, togglePaidAction } from "../../actions";

export const dynamic = "force-dynamic";

const NEXT: Record<string, { to: string; label: string } | undefined> = {
  MENUNGGU: { to: "DIKONFIRMASI", label: "Konfirmasi pesanan" },
  DIKONFIRMASI: { to: "DIANTAR", label: "Kurir berangkat" },
  DIANTAR: { to: "SELESAI", label: "Sampai di kamar" },
};

export default async function AdminPesanan({ searchParams }: { searchParams: { status?: string } }) {
  const status = searchParams.status && STATUS_LABEL[searchParams.status] ? (searchParams.status as OrderStatus) : undefined;
  const include = { items: true, user: true, proof: { select: { id: true } } } as const;

  const [orders, grouped] = await Promise.all([
    status
      ? db.order.findMany({ where: { status }, orderBy: { createdAt: status === "MENUNGGU" ? "asc" : "desc" }, take: 100, include })
      : // "Semua": pesanan yang menunggu konfirmasi selalu di atas (yang paling lama dulu), lalu sisanya terbaru dulu.
        Promise.all([
          db.order.findMany({ where: { status: "MENUNGGU" }, orderBy: { createdAt: "asc" }, include }),
          db.order.findMany({ where: { status: { not: "MENUNGGU" } }, orderBy: { createdAt: "desc" }, take: 100, include }),
        ]).then(([a, b]) => [...a, ...b]),
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count: Record<string, number> = Object.fromEntries(grouped.map((g) => [g.status, g._count._all]));

  return (
    <div className="space-y-4">
      <AutoRefresh active every={15000} />
      <h1 className="text-3xl font-extrabold">Pesanan masuk</h1>
      <p className="text-sm text-stone-600">Halaman ini menyegarkan diri tiap 15 detik. Pesanan baru dari pembeli muncul otomatis di sini.</p>
      <nav aria-label="Filter status" className="flex flex-wrap gap-2">
        <Link href="/admin/pesanan" className={`chip !px-3 !py-1.5 ${!status ? "bg-ink text-white" : "border border-line bg-white"}`}>Semua</Link>
        {Object.entries(STATUS_LABEL).map(([k, v]) => (
          <Link key={k} href={`/admin/pesanan?status=${k}`} className={`chip !px-3 !py-1.5 ${status === k ? "bg-ink text-white" : "border border-line bg-white"}`}>
            {v} ({count[k] ?? 0})
          </Link>
        ))}
      </nav>

      {orders.map((o) => {
        const next = NEXT[o.status];
        const wa = o.phone.replace(/\D/g, "").replace(/^0/, "62");
        const baru = o.status === "MENUNGGU";
        return (
          <article key={o.id} className={`card space-y-3 p-4 ${baru ? "!border-toast-deep ring-2 ring-toast/40" : ""}`}>
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/pesanan/${o.id}`} className="font-display text-lg font-bold hover:underline">{orderCode(o.id)}</Link>
              <StatusChip status={o.status} />
              <span className={`chip ${o.paid ? "bg-green-100 text-leaf" : "bg-stone-100 text-stone-700"}`}>{paymentLabel(o.paymentMethod)} · {o.paid ? "Lunas" : "Belum lunas"}</span>
              <span className="ml-auto text-sm text-stone-500">{o.createdAt.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })}</span>
            </div>
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="font-semibold">{o.user.name}</p>
                <p className="text-stone-500">{o.user.email}</p>
                <p>{o.location}, kamar {o.room}</p>
                <a className="text-toast-deep underline" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">{o.phone}</a>
                {o.note && <p className="mt-1 text-stone-600">Catatan: {o.note}</p>}
              </div>
              <ul>
                {o.items.map((i) => (
                  <li key={i.id}>{i.qty}× {i.name}{i.toppings ? ` (+ ${i.toppings})` : ""}</li>
                ))}
                <li className="mt-1 font-bold">Total {rupiah(o.total)}{o.voucherCode ? ` · ${o.voucherCode}` : ""}</li>
              </ul>
            </div>
            {o.paymentMethod === "QRIS" && (
              <div className="text-sm">
                {o.proof ? (
                  <a href={`/api/bukti/${o.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/bukti/${o.id}`} alt={`Bukti transaksi ${orderCode(o.id)}`} className="h-24 w-24 rounded-lg border border-line object-cover" />
                    <span className="font-semibold text-toast-deep underline">Lihat bukti transaksi (cocokkan dengan {rupiah(o.total)})</span>
                  </a>
                ) : (
                  <p className="text-stone-500">Tidak ada bukti transaksi (pesanan dibuat sebelum fitur unggah bukti).</p>
                )}
              </div>
            )}
            <div className="flex flex-wrap gap-2 border-t border-line pt-3">
              {next && (
                <form action={setStatusAction}>
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="status" value={next.to} />
                  <SubmitButton className="btn-primary !py-1.5">{next.label}</SubmitButton>
                </form>
              )}
              {o.status !== "DIBATALKAN" && (
                <form action={togglePaidAction}>
                  <input type="hidden" name="id" value={o.id} />
                  <SubmitButton className="btn-ghost !py-1.5">{o.paid ? "Tandai belum lunas" : "Tandai lunas"}</SubmitButton>
                </form>
              )}
              {(o.status === "MENUNGGU" || o.status === "DIKONFIRMASI") && (
                <form action={setStatusAction}>
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="status" value="DIBATALKAN" />
                  <SubmitButton className="btn-danger !py-1.5">{baru ? "Tolak pesanan" : "Batalkan"}</SubmitButton>
                </form>
              )}
            </div>
          </article>
        );
      })}
      {orders.length === 0 && <p className="text-stone-500">Belum ada pesanan{status ? " dengan status ini" : ""}.</p>}
    </div>
  );
}
