import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { CartView } from "@/components/CartView";

export const dynamic = "force-dynamic";

export default async function KeranjangPage() {
  const s = await getSession();
  const user = s ? await db.user.findUnique({ where: { id: s.uid } }) : null;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Keranjang & checkout</h1>
      <CartView loggedIn={!!s && s.role === "PEMBELI"} phone={user?.phone ?? ""} />
    </div>
  );
}
