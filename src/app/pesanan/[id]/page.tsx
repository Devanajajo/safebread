import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { orderCode, paymentLabel, rupiah, waLink, WA } from "@/lib/format";
import { StatusChip } from "@/components/StatusChip";
import { AutoRefresh } from "@/components/AutoRefresh";
import { reviewAction } from "../../actions";

export const dynamic = "force-dynamic";

const STAGES = ["Dapur", "Kurir", "Kamar"];
const STAGE_OF: Record<string, number> = { MENUNGGU: -1, DIKONFIRMASI: 0, DIANTAR: 1, SELESAI: 2, DIBATALKAN: -1 };

export default async function DetailPesanan({ params }: { params: { id: string } }) {
  const s = await requireUser();
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();
  const o = await db.order.findUnique({ where: { id }, include: { items: true, review: true, proof: { select: { id: true } } } });
  if (!o || (o.userId !== s.uid && s.role !== "ADMIN")) notFound();

  const stage = STAGE_OF[o.status];
  const final = o.status === "SELESAI" || o.status === "DIBATALKAN";
  const code = orderCode(o.id);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <AutoRefresh active={!final} />
      <Link href={s.role === "ADMIN" ? "/admin/pesanan" : "/pesanan"} className="text-sm font-semibold text-toast-deep underline">← Kembali</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-extrabold">{code}</h1>
        <StatusChip status={o.status} />
      </div>

      <section aria-label="Lacak pesanan" className="card p-5">
        {o.status === "MENUNGGU" && <p className="mb-4 rounded-lg bg-toast-tint px-3 py-2 text-sm">Pesananmu sudah masuk. Admin akan segera mengonfirmasi.</p>}
        {o.status === "DIBATALKAN" && <p className="mb-4 rounded-lg bg-orange-50 px-3 py-2 text-sm text-berry">Pesanan dibatalkan. Hubungi admin jika ini keliru.</p>}
        <ol className="grid grid-cols-3 gap-2">
          {STAGES.map((label, i) => {
            const done = stage >= i;
            return (
              <li key={label} className="text-center">
                <div className={`mx-auto grid h-11 w-11 place-items-center rounded-full text-lg font-bold ${done ? "bg-toast" : "bg-stone-100 text-stone-400"}`}>
                  {done ? "✓" : i + 1}
                </div>
                <p className={`mt-1 text-sm font-semibold ${done ? "" : "text-stone-400"}`}>{label}</p>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-center text-sm text-stone-600">
          Tujuan: {o.location}, kamar {o.room}
        </p>
      </section>

      {o.paymentMethod === "QRIS" && o.proof && (
        <section className="card p-5">
          <h2 className="text-lg font-bold">Bukti pembayaran QRIS</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/bukti/${o.id}`} alt="Bukti transaksi QRIS" className="my-3 max-h-72 rounded-lg border border-line" />
          <p className="text-sm text-stone-600">
            {o.paid ? "Pembayaran sudah dikonfirmasi admin." : "Admin akan mencocokkan bukti ini dengan total " + rupiah(o.total) + " sebelum mengonfirmasi pesananmu."}
          </p>
        </section>
      )}

      <section className="card divide-y divide-line">
        {o.items.map((i) => (
          <div key={i.id} className="flex justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">{i.qty}× {i.name}</p>
              {i.toppings && <p className="text-sm text-stone-600">+ {i.toppings}</p>}
            </div>
            <p className="font-semibold">{rupiah(i.unitPrice * i.qty)}</p>
          </div>
        ))}
        <dl className="space-y-1 p-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{rupiah(o.subtotal)}</dd></div>
          {o.discount > 0 && <div className="flex justify-between text-leaf"><dt>Voucher {o.voucherCode}</dt><dd>− {rupiah(o.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Ongkir</dt><dd>Gratis</dd></div>
          <div className="flex justify-between pt-1 font-display text-lg font-bold"><dt>Total</dt><dd>{rupiah(o.total)}</dd></div>
          <div className="flex justify-between text-stone-600"><dt>Pembayaran</dt><dd>{paymentLabel(o.paymentMethod)} · {o.paid ? "Lunas" : "Belum lunas"}</dd></div>
          {o.note && <div className="flex justify-between text-stone-600"><dt>Catatan</dt><dd>{o.note}</dd></div>}
        </dl>
      </section>

      {WA && (
        <div className="flex flex-wrap gap-2">
          <a className="btn-ghost" href={waLink(`Halo SafeBread, soal pesanan ${code}`)} target="_blank" rel="noreferrer">Chat admin via WhatsApp</a>
          {o.status === "SELESAI" && (
            <a className="btn-danger" href={waLink(`Halo SafeBread, pesanan ${code} sampai dalam keadaan dingin/kurang sesuai.`)} target="_blank" rel="noreferrer">
              Roti dingin? Laporkan via WA
            </a>
          )}
        </div>
      )}

      {o.status === "SELESAI" && o.userId === s.uid && (
        <section className="card p-5">
          <h2 className="text-lg font-bold">Ulasan</h2>
          {o.review ? (
            <p className="mt-2 text-sm">Terima kasih! Kamu memberi {"★".repeat(o.review.rating)}{"☆".repeat(5 - o.review.rating)}{o.review.comment ? ` — “${o.review.comment}”` : ""}</p>
          ) : (
            <form action={reviewAction} className="mt-3 space-y-3">
              <input type="hidden" name="orderId" value={o.id} />
              <fieldset className="flex gap-2">
                <legend className="label">Nilai pesananmu</legend>
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="cursor-pointer rounded-xl border border-line px-3 py-2 font-semibold has-[:checked]:border-toast-deep has-[:checked]:bg-toast-tint">
                    <input type="radio" name="rating" value={n} required className="sr-only" />
                    {n} ★
                  </label>
                ))}
              </fieldset>
              <textarea name="comment" maxLength={300} rows={2} placeholder="Ceritakan pengalamanmu (opsional)" className="input" />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="cold" /> Rotinya sampai dingin</label>
              <button className="btn-primary">Kirim ulasan</button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
