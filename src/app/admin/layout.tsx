import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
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
          <Link key={href} href={href} className="chip !px-4 !py-2 border border-line bg-white hover:bg-toast-tint">{label}</Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
