import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const menunggu = await db.order.count({ where: { status: "MENUNGGU" } });
  const links = [
    ["/admin", "Ringkasan"],
    ["/admin/pesanan", "Pesanan"],
    ["/admin/menu", "Menu & topping"],
    ["/admin/voucher", "Voucher"],
  ];
  return (
    <div className="space-y-5">
      <nav aria-label="Menu admin" className="flex flex-wrap gap-2">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="chip !px-4 !py-2 border border-line bg-white hover:bg-toast-tint">
            {label}
            {href === "/admin/pesanan" && menunggu > 0 && (
              <span className="ml-2 rounded-full bg-toast px-2 py-0.5 text-xs font-bold text-ink">{menunggu} baru</span>
            )}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
