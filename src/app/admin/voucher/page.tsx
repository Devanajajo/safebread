import { db } from "@/lib/db";
import { deleteVoucherAction, saveVoucherAction } from "../../actions";

export const dynamic = "force-dynamic";

export default async function AdminVoucher() {
  const vouchers = await db.voucher.findMany({ orderBy: { id: "asc" } });
  return (
    <div className="space-y-3">
      <h1 className="text-3xl font-extrabold">Voucher</h1>
      {[{ id: 0 } as { id: number; code?: string; discount?: number; minOrder?: number; active?: boolean }, ...vouchers].map((v) => (
        <form key={v.id} action={saveVoucherAction} className="card flex flex-wrap items-center gap-2 p-3">
          <input type="hidden" name="id" value={v.id} />
          <input name="code" required defaultValue={v.code} placeholder={v.id ? "Kode" : "Kode baru"} aria-label="Kode voucher" className="input !w-44 uppercase" />
          <input name="discount" type="number" min={1} required defaultValue={v.discount} placeholder="Potongan (Rp)" aria-label="Potongan" className="input !w-36" />
          <input name="minOrder" type="number" min={0} defaultValue={v.minOrder ?? 0} placeholder="Min. belanja" aria-label="Minimal belanja" className="input !w-36" />
          <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="active" defaultChecked={v.active ?? true} /> Aktif</label>
          <button className="btn-primary !py-1.5">{v.id ? "Simpan" : "Tambah"}</button>
          {v.id ? <button formAction={deleteVoucherAction} className="btn-danger !py-1.5">Hapus</button> : null}
        </form>
      ))}
    </div>
  );
}
