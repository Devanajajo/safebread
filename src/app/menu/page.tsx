import Link from "next/link";
import { db } from "@/lib/db";
import { MenuCard } from "@/components/MenuCard";

export const dynamic = "force-dynamic";

export default async function MenuPage({ searchParams }: { searchParams: { kategori?: string } }) {
  const [items, toppings] = await Promise.all([
    db.menuItem.findMany({ where: { available: true }, orderBy: { id: "asc" } }),
    db.topping.findMany({ where: { available: true }, orderBy: { id: "asc" } }),
  ]);
  const cats = Array.from(new Set(items.map((i) => i.category)));
  const active = searchParams.kategori && cats.includes(searchParams.kategori) ? searchParams.kategori : null;
  const shown = active ? items.filter((i) => i.category === active) : items;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold">Menu</h1>
        <p className="text-stone-600">Hangat dari panggangan, diantar 15–20 menit.</p>
      </div>
      <nav aria-label="Kategori" className="flex flex-wrap gap-2">
        <Link href="/menu" className={`chip !px-4 !py-2 ${!active ? "bg-ink text-white" : "border border-line bg-white"}`}>Semua</Link>
        {cats.map((c) => (
          <Link key={c} href={`/menu?kategori=${encodeURIComponent(c)}`} className={`chip !px-4 !py-2 ${active === c ? "bg-ink text-white" : "border border-line bg-white"}`}>
            {c}
          </Link>
        ))}
      </nav>
      <div className="grid gap-3 md:grid-cols-2">
        {shown.map((i) => (
          <MenuCard key={i.id} item={i} toppings={toppings} />
        ))}
      </div>
      {shown.length === 0 && <p className="text-stone-500">Belum ada menu tersedia.</p>}
    </div>
  );
}
