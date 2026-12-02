"use client";

import { useRef, useState } from "react";

const MAKS_SISI = 1400;
const MAKS_BYTE = 4 * 1024 * 1024;

// Perkecil screenshot di browser (maks. 1400 px, JPEG) supaya cepat terkirim dan muat di batas unggah Vercel.
async function perkecil(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const skala = Math.min(1, MAKS_SISI / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * skala);
    const h = Math.round(bmp.height * skala);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bmp, 0, 0, w, h);
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], "bukti-transaksi.jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export function ProofUpload() {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [info, setInfo] = useState("");

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (preview) URL.revokeObjectURL(preview);
    if (!f) {
      setPreview(null);
      setInfo("");
      return;
    }
    const out = await perkecil(f);
    if (out.size > MAKS_BYTE) {
      if (input.current) input.current.value = "";
      setPreview(null);
      setInfo("Ukuran gambar terlalu besar (maks. 4 MB). Pilih screenshot lain.");
      return;
    }
    if (out !== f && input.current) {
      const dt = new DataTransfer();
      dt.items.add(out);
      input.current.files = dt.files;
    }
    setPreview(URL.createObjectURL(out));
    setInfo(`${Math.max(1, Math.round(out.size / 1024))} KB siap dikirim`);
  }

  return (
    <div>
      <label className="label" htmlFor="proof">Unggah screenshot bukti transaksi</label>
      <input
        ref={input}
        id="proof"
        name="proof"
        type="file"
        required
        accept="image/png,image/jpeg,image/webp"
        onChange={onChange}
        className="input !py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-toast file:px-3 file:py-1.5 file:font-semibold"
      />
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Pratinjau bukti transaksi" className="mt-2 max-h-48 rounded-lg border border-line" />
      )}
      <p className="mt-1 text-xs text-stone-600">Pesanan baru bisa dikirim setelah bukti transaksi diunggah. {info}</p>
    </div>
  );
}
