import Link from "next/link";
import { db } from "@/lib/db";
import { orderCode, paymentLabel, rupiah, STATUS_LABEL } from "@/lib/format";
import { StatusChip } from "@/components/StatusChip";
import { AutoRefresh } from "@/components/AutoRefresh";
import { setStatusAction, togglePaidAction } from "../../actions";

export const dynamic = "force-dynamic";

const NEXT: Record<string, { to: string; label: string } | undefined> = {
  MENUNGGU: { to: "DIKONFIRMASI", label: "Konfirmasi & proses" },
  DIKONFIRMASI: { to: "DIANTAR", label: "Kurir berangkat" },
  DIANTAR: { to: "SELESAI", label: "Sampai di kamar" },
};

export default async function AdminPesanan({ searchParams }: { searchParams: { status?: string } }) {
  const status = searchParams.status && STATUS_LABEL[searchParams.status] ? searchParams.status : undefined;
  const orders = await db.order.findMany({
    where: status ? { status: status as never } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { items: true, user: true },
  });

  return (
    <div className="space-y-4">
      <AutoRefresh active every={20000} />
      <h1 className="text-3xl font-extrabold">Pesanan</h1>
      <nav aria-label="Filter status" className="flex flex-wrap gap-2">
        <Link href="/admin/pesanan" className={`chip !px-3 !py-1.5 ${!status ? "bg-ink text-white" : "border border-line bg-white"}`}>Semua</Link>
        {Object.entries(STATUS_LABEL).map(([k, v]) => (
          <Link key={k} href={`/admin/pesanan?status=${k}`} className={`chip !px-3 !py-1.5 ${status === k ? "bg-ink text-white" : "border border-line bg-white"}`}>{v}</Link>
        ))}
      </nav>

      {orders.map((o) => {
        const next = NEXT[o.status];
        const wa = o.phone.replace(/\D/g, "").replace(/^0/, "62");
        return (
          <article key={o.id} className="card space-y-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/pesanan/${o.id}`} className="font-display text-lg font-bold hover:underline">{orderCode(o.id)}</Link>
              <StatusChip status={o.status} />
              <span className={`chip ${o.paid ? "bg-green-100 text-leaf" : "bg-stone-100 text-stone-700"}`}>{paymentLabel(o.paymentMethod)} · {o.paid ? "Lunas" : "Belum lunas"}</span>
              <span className="ml-auto text-sm text-stone-500">{o.createdAt.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })}</span>
            </div>
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="font-semibold">{o.user.name}</p>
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
            <div className="flex flex-wrap gap-2 border-t border-line pt-3">
              {next && (
                <form action={setStatusAction}>
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="status" value={next.to} />
                  <button className="btn-primary !py-1.5">{next.label}</button>
                </form>
              )}
              {o.status !== "DIBATALKAN" && (
                <form action={togglePaidAction}>
                  <input type="hidden" name="id" value={o.id} />
                  <button className="btn-ghost !py-1.5">{o.paid ? "Tandai belum lunas" : "Tandai lunas"}</button>
                </form>
              )}
              {(o.status === "MENUNGGU" || o.status === "DIKONFIRMASI") && (
                <form action={setStatusAction}>
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="status" value="DIBATALKAN" />
                  <button className="btn-danger !py-1.5">Batalkan</button>
                </form>
              )}
            </div>
          </article>
        );
      })}
      {orders.length === 0 && <p className="text-stone-500">Tidak ada pesanan.</p>}
    </div>
  );
}
