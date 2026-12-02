import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Endpoint ringan: hanya mengembalikan "versi" pesanan (jumlah + waktu update terakhir).
// Admin melihat semua pesanan, pembeli hanya pesanannya sendiri.
export async function GET() {
  const s = await getSession();
  if (!s) return NextResponse.json({ v: null }, { status: 401 });
  const where = s.role === "ADMIN" ? {} : { userId: s.uid };
  const a = await db.order.aggregate({ where, _count: { _all: true }, _max: { updatedAt: true } });
  const v = `${a._count._all}-${a._max.updatedAt?.getTime() ?? 0}`;
  return NextResponse.json({ v }, { headers: { "Cache-Control": "no-store" } });
}
