import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { COOKIE, authKey } from "@/lib/secret";

export async function middleware(req: NextRequest) {
  const t = req.cookies.get(COOKIE)?.value;
  let role: string | null = null;
  if (t) {
    try {
      const { payload } = await jwtVerify(t, authKey());
      role = payload.role as string;
    } catch {}
  }
  const { pathname } = req.nextUrl;
  const needAdmin = pathname.startsWith("/admin");
  if ((needAdmin && role !== "ADMIN") || (!needAdmin && !role)) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/pesanan/:path*"] };
