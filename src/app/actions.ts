"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createSession, destroySession, getSession, requireAdmin } from "@/lib/auth";
import { PAYMENTS, rupiah } from "@/lib/format";

export type State = { error?: string; orderId?: number; redirectTo?: string; lihatPesanan?: boolean };
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const num = (fd: FormData, k: string) => Math.max(0, Math.floor(Number(fd.get(k)) || 0));

/* ---------- Auth ---------- */
export async function registerAction(_: State, fd: FormData): Promise<State> {
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const phone = str(fd, "phone");
  const password = String(fd.get("password") ?? "");
  if (name.length < 2) return { error: "Nama minimal 2 karakter." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Format email tidak valid." };
  if (password.length < 6) return { error: "Password minimal 6 karakter." };
  if (await db.user.findUnique({ where: { email } })) return { error: "Email sudah terdaftar. Silakan masuk." };
  // Akun baru SELALU pembeli. Admin hanya dibuat lewat seed.
  const u = await db.user.create({
    data: { name, email, phone: phone || null, passwordHash: await bcrypt.hash(password, 10), role: "PEMBELI" },
  });
  await createSession({ uid: u.id, role: "PEMBELI", name: u.name });
  // Browser yang berpindah halaman (lihat AuthForm), bukan redirect() dari server action.
  return { redirectTo: "/menu" };
}

export async function loginAction(_: State, fd: FormData): Promise<State> {
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const next = str(fd, "next");
  const u = await db.user.findUnique({ where: { email } });
  if (!u || !(await bcrypt.compare(password, u.passwordHash))) return { error: "Email atau password salah." };
  await createSession({ uid: u.id, role: u.role, name: u.name });
  if (u.role === "ADMIN") return { redirectTo: "/admin" };
  const aman = next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") && !next.startsWith("/admin");
  return { redirectTo: aman ? next : "/menu" };
}

export async function logoutAction() {
  destroySession();
  redirect("/");
}

/* ---------- Voucher & pesanan ---------- */
async function voucherCalc(code: string, subtotal: number) {
  const c = code.trim().toUpperCase();
  if (!c) return { discount: 0, code: null as string | null, bad: false, message: "" };
  const v = await db.voucher.findUnique({ where: { code: c } });
  if (!v || !v.active) return { discount: 0, code: null, bad: true, message: "Kode voucher tidak ditemukan atau sudah tidak aktif." };
  if (subtotal < v.minOrder) return { discount: 0, code: null, bad: true, message: `Voucher ini butuh belanja minimal ${rupiah(v.minOrder)}.` };
  const discount = Math.min(v.discount, subtotal);
  return { discount, code: v.code, bad: false, message: `Voucher dipakai, hemat ${rupiah(discount)}.` };
}

export async function cekVoucher(code: string, subtotal: number) {
  const r = await voucherCalc(String(code), Number(subtotal) || 0);
  return { ok: !r.bad && r.discount > 0, discount: r.discount, message: r.message };
}

type CartIn = { menuId: number; qty: number; toppingIds: number[] };

async function priceCart(raw: string) {
  let cart: CartIn[];
  try {
    cart = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(cart) || cart.length === 0 || cart.length > 30) return null;
  const [menus, tops] = await Promise.all([
    db.menuItem.findMany({ where: { available: true } }),
    db.topping.findMany({ where: { available: true } }),
  ]);
  const lines = [];
  for (const c of cart) {
    const m = menus.find((x) => x.id === Number(c.menuId));
    const qty = Math.floor(Number(c.qty));
    if (!m || !(qty >= 1 && qty <= 20)) return null;
    const ids = Array.isArray(c.toppingIds) ? c.toppingIds.map(Number) : [];
    const ts = tops.filter((t) => ids.includes(t.id));
    lines.push({
      menuItemId: m.id,
      name: m.name,
      unitPrice: m.price + ts.reduce((a, t) => a + t.price, 0),
      qty,
      toppingIds: ts.map((t) => t.id),
      toppings: ts.map((t) => t.name).join(", "),
    });
  }
  return { lines, subtotal: lines.reduce((a, l) => a + l.unitPrice * l.qty, 0) };
}

const MAKS_BUKTI = 4 * 1024 * 1024; // 4 MB

// Cek jenis gambar dari isi file (bukan dari nama/ekstensi).
function jenisGambar(b: Buffer): string | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

async function bacaBukti(fd: FormData): Promise<{ error: string } | { mime: string; data: Buffer }> {
  const f = fd.get("proof");
  if (!f || typeof f === "string" || f.size === 0) return { error: "Unggah screenshot bukti transaksi QRIS sebelum memesan." };
  if (f.size > MAKS_BUKTI) return { error: "Ukuran gambar bukti maksimal 4 MB." };
  const data = Buffer.from(await f.arrayBuffer());
  const mime = jenisGambar(data);
  if (!mime) return { error: "Bukti harus berupa gambar JPG, PNG, atau WebP." };
  return { mime, data };
}

export async function placeOrderAction(_: State, fd: FormData): Promise<State> {
  const s = await getSession();
  if (!s) return { error: "Silakan masuk dulu untuk memesan." };
  const location = str(fd, "location");
  const room = str(fd, "room");
  const phone = str(fd, "phone");
  const payment = str(fd, "payment");
  const note = str(fd, "note").slice(0, 200);
  if (location.length < 2 || !room) return { error: "Isi nama kos/asrama dan nomor kamar." };
  if (!/^[0-9+\s-]{8,20}$/.test(phone)) return { error: "Nomor WhatsApp tidak valid." };
  if (!PAYMENTS.some((p) => p.key === payment)) return { error: "Pilih metode pembayaran." };

  // QRIS: bukti transaksi wajib diunggah sebelum pesanan bisa dikirim.
  let bukti: { mime: string; data: Buffer } | null = null;
  if (payment === "QRIS") {
    const r = await bacaBukti(fd);
    if ("error" in r) return { error: r.error };
    bukti = r;
  }

  const priced = await priceCart(String(fd.get("cart") ?? ""));
  if (!priced) return { error: "Keranjang kosong atau ada menu yang sudah tidak tersedia. Periksa keranjang Anda." };

  // Semua akses database dibungkus try/catch: kalau gagal, pembeli melihat pesan yang jelas
  // (bukan halaman "Application error"), dan penyebab aslinya tercatat di Vercel > Logs.
  try {
    const pending = await db.order.count({ where: { userId: s.uid, status: "MENUNGGU" } });
    if (pending >= 3)
      return {
        error: "Masih ada 3 pesanan yang menunggu konfirmasi admin. Lihat statusnya di halaman Pesanan, atau tunggu sampai admin memprosesnya.",
        lihatPesanan: true,
      };

    const v = await voucherCalc(str(fd, "voucher"), priced.subtotal);
    if (v.bad) return { error: v.message };

    const order = await db.order.create({
      data: {
        userId: s.uid,
        location: location.slice(0, 80),
        room: room.slice(0, 20),
        phone,
        paymentMethod: payment,
        note: note || null,
        subtotal: priced.subtotal,
        discount: v.discount,
        total: priced.subtotal - v.discount,
        voucherCode: v.code,
        items: { create: priced.lines },
        ...(bukti ? { proof: { create: { mime: bukti.mime, data: bukti.data } } } : {}),
      },
    });
    return { orderId: order.id };
  } catch (e) {
    console.error("[placeOrderAction] gagal membuat pesanan:", e);
    return { error: "Pesanan gagal disimpan karena gangguan di server. Coba lagi sebentar lagi; jika terus gagal, hubungi admin." };
  }
}

export async function reviewAction(fd: FormData) {
  const s = await getSession();
  if (!s) redirect("/login");
  const orderId = num(fd, "orderId");
  const rating = num(fd, "rating");
  if (rating < 1 || rating > 5) return;
  const o = await db.order.findUnique({ where: { id: orderId }, include: { review: true } });
  if (!o || o.userId !== s.uid || o.status !== "SELESAI" || o.review) return;
  await db.review.create({
    data: { orderId, userId: s.uid, rating, comment: str(fd, "comment").slice(0, 300) || null, cold: fd.get("cold") === "on" },
  });
  revalidatePath(`/pesanan/${orderId}`);
}

/* ---------- Admin: pesanan ---------- */
const STATUSES = ["MENUNGGU", "DIKONFIRMASI", "DIANTAR", "SELESAI", "DIBATALKAN"] as const;

// Alur status yang diizinkan. Mencegah lompatan status (mis. klik ganda atau halaman admin yang sudah usang).
const FLOW: Record<string, string[]> = {
  MENUNGGU: ["DIKONFIRMASI", "DIBATALKAN"],
  DIKONFIRMASI: ["DIANTAR", "DIBATALKAN"],
  DIANTAR: ["SELESAI"],
  SELESAI: [],
  DIBATALKAN: [],
};

export async function setStatusAction(fd: FormData) {
  await requireAdmin();
  const status = str(fd, "status") as (typeof STATUSES)[number];
  if (!STATUSES.includes(status)) return;
  const id = num(fd, "id");
  const o = await db.order.findUnique({ where: { id }, select: { status: true } });
  if (o && FLOW[o.status]?.includes(status)) {
    await db.order.update({ where: { id }, data: { status } });
  }
  revalidatePath("/admin", "layout");
  revalidatePath(`/pesanan/${id}`);
}

export async function togglePaidAction(fd: FormData) {
  await requireAdmin();
  const id = num(fd, "id");
  const o = await db.order.findUnique({ where: { id } });
  if (o) await db.order.update({ where: { id }, data: { paid: !o.paid } });
  revalidatePath("/admin", "layout");
}

/* ---------- Admin: menu, topping, voucher ---------- */
export async function saveMenuAction(fd: FormData) {
  await requireAdmin();
  const id = num(fd, "id");
  const data = {
    name: str(fd, "name"),
    description: str(fd, "description"),
    price: num(fd, "price"),
    category: str(fd, "category") || "Roti Bakar",
    imageUrl: str(fd, "imageUrl") || null,
    available: fd.get("available") === "on",
  };
  if (!data.name || data.price <= 0) return;
  if (id) await db.menuItem.update({ where: { id }, data });
  else await db.menuItem.create({ data });
  revalidatePath("/", "layout");
}

export async function deleteMenuAction(fd: FormData) {
  await requireAdmin();
  await db.menuItem.deleteMany({ where: { id: num(fd, "id") } });
  revalidatePath("/", "layout");
}

export async function saveToppingAction(fd: FormData) {
  await requireAdmin();
  const id = num(fd, "id");
  const data = { name: str(fd, "name"), price: num(fd, "price"), available: fd.get("available") === "on" };
  if (!data.name) return;
  if (id) await db.topping.update({ where: { id }, data });
  else await db.topping.create({ data });
  revalidatePath("/", "layout");
}

export async function deleteToppingAction(fd: FormData) {
  await requireAdmin();
  await db.topping.deleteMany({ where: { id: num(fd, "id") } });
  revalidatePath("/", "layout");
}

export async function saveVoucherAction(fd: FormData) {
  await requireAdmin();
  const id = num(fd, "id");
  const code = str(fd, "code").toUpperCase().replace(/\s+/g, "");
  const data = { code, discount: num(fd, "discount"), minOrder: num(fd, "minOrder"), active: fd.get("active") === "on" };
  if (!code || data.discount <= 0) return;
  if (id) await db.voucher.update({ where: { id }, data });
  else await db.voucher.upsert({ where: { code }, update: data, create: data });
  revalidatePath("/admin/voucher");
}

export async function deleteVoucherAction(fd: FormData) {
  await requireAdmin();
  await db.voucher.deleteMany({ where: { id: num(fd, "id") } });
  revalidatePath("/admin/voucher");
}