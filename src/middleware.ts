import { NextResponse, type NextRequest } from "next/server";
import { COOKIE } from "@/lib/secret";

// Middleware hanya memeriksa APAKAH cookie sesi ada (pengalih cepat ke halaman login).
// Keaslian sesi dan peran (ADMIN/PEMBELI) diverifikasi di server oleh requireUser() dan requireAdmin()
// (lihat src/lib/auth.ts, src/app/admin/layout.tsx, src/app/pesanan/*), jadi keamanan tidak bergantung pada middleware.
export function middleware(req: NextRequest) {
  if (!req.cookies.has(COOKIE)) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(req.nextUrl.pathname)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/pesanan/:path*"] };
