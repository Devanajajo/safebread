import { STATUS_LABEL } from "@/lib/format";

const tone: Record<string, string> = {
  MENUNGGU: "bg-stone-100 text-stone-700",
  DIKONFIRMASI: "bg-toast-tint text-toast-deep",
  DIANTAR: "bg-sky-100 text-sky-800",
  SELESAI: "bg-green-100 text-leaf",
  DIBATALKAN: "bg-orange-100 text-berry",
};

export function StatusChip({ status }: { status: string }) {
  return <span className={`chip ${tone[status] ?? ""}`}>{STATUS_LABEL[status] ?? status}</span>;
}
