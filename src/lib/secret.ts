export const COOKIE = "sb_session";

export function authKey() {
  const s = process.env.AUTH_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET belum diset");
  return new TextEncoder().encode(s || "dev-secret-hanya-untuk-lokal-0123456789");
}
