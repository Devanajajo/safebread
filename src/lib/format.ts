export const rupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");
export const orderCode = (id: number) => "SB-" + String(id).padStart(4, "0");

export const STATUS_LABEL: Record<string, string> = {
  MENUNGGU: "Menunggu konfirmasi",
  DIKONFIRMASI: "Diproses dapur",
  DIANTAR: "Diantar kurir",
  SELESAI: "Sampai di kamar",
  DIBATALKAN: "Dibatalkan",
};

export const PAYMENTS = [
  { key: "QRIS", label: "QRIS", hint: "Scan kode QR lalu unggah bukti transaksi" },
  { key: "COD", label: "Tunai (COD)", hint: "Bayar ke kurir di depan kamar" },
] as const;

// Pesanan lama yang dibayar lewat metode yang sudah dihapus tetap tampil dengan nama aslinya.
const LEGACY: Record<string, string> = { GOPAY: "GoPay", SHOPEEPAY: "ShopeePay" };
export const paymentLabel = (k: string) => PAYMENTS.find((p) => p.key === k)?.label ?? LEGACY[k] ?? k;

export const WA = process.env.NEXT_PUBLIC_WA_ADMIN || "";
export const waLink = (text: string, to = WA) => `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
