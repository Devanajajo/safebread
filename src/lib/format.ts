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
  { key: "QRIS", label: "QRIS", hint: "Scan setelah pesanan dikonfirmasi" },
  { key: "COD", label: "Tunai (COD)", hint: "Bayar ke kurir di depan kamar" },
  { key: "GOPAY", label: "GoPay", hint: "Transfer, dikonfirmasi admin" },
  { key: "SHOPEEPAY", label: "ShopeePay", hint: "Transfer, dikonfirmasi admin" },
] as const;

export const paymentLabel = (k: string) => PAYMENTS.find((p) => p.key === k)?.label ?? k;

export const WA = process.env.NEXT_PUBLIC_WA_ADMIN || "";
export const waLink = (text: string, to = WA) => `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
