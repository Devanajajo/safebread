# SafeBread

Website pemesanan roti bakar untuk mahasiswa kos & asrama UNAI.
Stack: **Next.js 14 (App Router) · Prisma · PostgreSQL · Tailwind CSS**. Siap deploy ke Vercel.

## Fitur
- **Pembeli**: daftar & masuk, lihat menu per kategori, pilih topping, keranjang, checkout (nama kos/asrama + nomor kamar), voucher, bayar QRIS (kode QR tampil di checkout, wajib unggah screenshot bukti transaksi) / COD, lacak pesanan (Dapur → Kurir → Kamar, refresh otomatis), riwayat, pesan ulang 1 klik, ulasan bintang, tombol "Roti dingin? Laporkan via WA".
- **Admin (hanya 1 akun)**: ringkasan (pesanan hari ini, pendapatan, rating), konfirmasi & ubah status pesanan, tandai lunas, batalkan, kelola menu, topping, dan voucher.
- Harga selalu dihitung ulang di server, jadi tidak bisa dimanipulasi dari browser.
- Pendaftaran publik **selalu** membuat akun pembeli. Akun admin hanya dibuat lewat `npm run seed`.

## Jalankan di komputer
1. `npm install`
2. Salin `.env.example` menjadi `.env`, lalu isi (database bisa gratis di https://neon.tech).
3. `npm run db:push` (membuat/memperbarui tabel; jalankan lagi setiap `prisma/schema.prisma` berubah)
4. `npm run seed` (membuat akun admin, menu contoh, topping, voucher `NUGASKENYANG`)
5. `npm run dev` lalu buka http://localhost:3000

## Deploy ke Vercel lewat GitHub
1. Push folder ini ke repository GitHub baru.
2. Buat database PostgreSQL (Neon / Supabase / Vercel Postgres). Jalankan langkah 3 dan 4 di atas **sekali** dari komputer Anda dengan `DATABASE_URL` database tersebut.
3. Di Vercel: **Add New → Project → import repo**. Isi Environment Variables:
   `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_WA_ADMIN`.
   (`ADMIN_EMAIL` dan `ADMIN_PASSWORD` hanya perlu saat menjalankan seed.)
4. Klik **Deploy**. Setiap `git push` berikutnya otomatis ter-deploy.

## Yang perlu Anda ganti
- `public/qris.png` → gambar QRIS toko yang tampil di halaman checkout (ganti file ini jika QRIS berubah).
- Menu, harga, topping, dan voucher contoh → ubah lewat halaman **Admin**. Foto menu diisi dengan URL gambar.
- `NEXT_PUBLIC_WA_ADMIN` → nomor WhatsApp admin/kurir (format `62812...`).

## Struktur singkat
- `prisma/schema.prisma` skema database · `prisma/seed.ts` data awal
- `src/app/actions.ts` semua server action (auth, pesanan, voucher, admin)
- `src/app/admin/*` halaman admin · `src/app/pesanan/*` riwayat & pelacakan
- `src/middleware.ts` melindungi `/admin` dan `/pesanan`
