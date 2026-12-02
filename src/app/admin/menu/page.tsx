import { db } from "@/lib/db";
import { deleteMenuAction, deleteToppingAction, saveMenuAction, saveToppingAction } from "../../actions";

export const dynamic = "force-dynamic";

type M = { id?: number; name?: string; description?: string; price?: number; category?: string; imageUrl?: string | null; available?: boolean };

function MenuForm({ m }: { m: M }) {
  return (
    <form action={saveMenuAction} className="card grid gap-2 p-3 md:grid-cols-[1.2fr_1.6fr_.7fr_.8fr_auto]">
      <input type="hidden" name="id" value={m.id ?? 0} />
      <input name="name" required defaultValue={m.name} placeholder="Nama menu" aria-label="Nama menu" className="input" />
      <input name="description" defaultValue={m.description} placeholder="Deskripsi singkat" aria-label="Deskripsi" className="input" />
      <input name="price" type="number" min={1} required defaultValue={m.price} placeholder="Harga" aria-label="Harga" className="input" />
      <input name="category" defaultValue={m.category ?? "Roti Bakar"} placeholder="Kategori" aria-label="Kategori" className="input" />
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="available" defaultChecked={m.available ?? true} /> Tersedia</label>
        <button className="btn-primary !py-1.5">{m.id ? "Simpan" : "Tambah"}</button>
        {m.id && <button formAction={deleteMenuAction} className="btn-danger !py-1.5">Hapus</button>}
      </div>
      <input name="imageUrl" defaultValue={m.imageUrl ?? ""} placeholder="URL foto (opsional, https://...)" aria-label="URL foto" className="input md:col-span-5" />
    </form>
  );
}

export default async function AdminMenu() {
  const [menus, tops] = await Promise.all([db.menuItem.findMany({ orderBy: { id: "asc" } }), db.topping.findMany({ orderBy: { id: "asc" } })]);
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-extrabold">Menu</h1>
        <h2 className="text-lg font-bold">Tambah menu baru</h2>
        <MenuForm m={{}} />
        <h2 className="pt-2 text-lg font-bold">Daftar menu</h2>
        {menus.map((m) => <MenuForm key={m.id} m={m} />)}
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">Topping</h2>
        {[{ id: 0 } as { id: number; name?: string; price?: number; available?: boolean }, ...tops].map((t) => (
          <form key={t.id} action={saveToppingAction} className="card flex flex-wrap items-center gap-2 p-3">
            <input type="hidden" name="id" value={t.id} />
            <input name="name" required defaultValue={t.name} placeholder={t.id ? "Nama topping" : "Topping baru"} aria-label="Nama topping" className="input !w-auto flex-1" />
            <input name="price" type="number" min={0} required defaultValue={t.price} placeholder="Harga" aria-label="Harga topping" className="input !w-28" />
            <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="available" defaultChecked={t.available ?? true} /> Tersedia</label>
            <button className="btn-primary !py-1.5">{t.id ? "Simpan" : "Tambah"}</button>
            {t.id ? <button formAction={deleteToppingAction} className="btn-danger !py-1.5">Hapus</button> : null}
          </form>
        ))}
      </section>
    </div>
  );
}
