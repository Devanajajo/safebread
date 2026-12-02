import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Menampilkan screenshot bukti transaksi. Hanya pemilik pesanan dan admin yang boleh melihat.
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s) return new NextResponse("Silakan masuk dulu.", { status: 401 });
  const orderId = Number(params.id);
  if (!Number.isInteger(orderId)) return new NextResponse("Tidak ditemukan.", { status: 404 });

  const p = await db.paymentProof.findUnique({
    where: { orderId },
    include: { order: { select: { userId: true } } },
  });
  if (!p || (s.role !== "ADMIN" && p.order.userId !== s.uid)) return new NextResponse("Tidak ditemukan.", { status: 404 });

  return new NextResponse(new Uint8Array(p.data), {
    headers: {
      "Content-Type": p.mime,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
