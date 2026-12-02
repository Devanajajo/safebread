import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { orderCode, rupiah } from "@/lib/format";
import { StatusChip } from "@/components/StatusChip";
import { ReorderButton } from "@/components/ReorderButton";
import { AutoRefresh } from "@/components/AutoRefresh";

export const dynamic = "force-dynamic";

export default async function PesananPage() {
  const s = await requireUser();
  const [orders, menus, tops] = await Promise.all([
    db.order.findMany({ where: { userId: s.uid }, orderBy: { createdAt: "desc" }, include: { items: true }, take: 50 }),
    db.menuItem.findMany({ where: { available: true } }),
    db.topping.findMany({ where: { available: true } }),
  ]);

  return (
    <div className="space-y-5">
      <AutoRefresh />
      <h1 className="text-3xl font-extrabold">Pesanan saya</h1>
      {orders.length === 0 && (
        <div className="card p-8 text-center">
          <p className="font-display text-xl font-bold">Belum ada pesanan</p>
          <Link href="/menu" className="btn-primary mt-4">Pesan sekarang</Link>
        </div>
      )}
      <div className="space-y-3">
        {orders.map((o) => {
          // Harga untuk "pesan ulang" selalu memakai harga menu terbaru.
          const reorder = o.items.flatMap((it) => {
            const m = menus.find((x) => x.id === it.menuItemId);
            if (!m) return [];
            return [{ menuId: m.id, name: m.name, price: m.price, qty: it.qty, toppings: tops.filter((t) => it.toppingIds.includes(t.id)) }];
          });
          return (
            <article key={o.id} className="card flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/pesanan/${o.id}`} className="font-display text-lg font-bold underline-offset-2 hover:underline">{orderCode(o.id)}</Link>
                  <StatusChip status={o.status} />
                </div>
                <p className="text-sm text-stone-600">
                  {o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                </p>
                <p className="text-sm text-stone-500">
                  {o.createdAt.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })} · {rupiah(o.total)}
                </p>
              </div>
              <Link href={`/pesanan/${o.id}`} className="btn-ghost !py-1.5">Lacak</Link>
              <ReorderButton items={reorder} />
            </article>
          );
        })}
      </div>
    </div>
  );
}
