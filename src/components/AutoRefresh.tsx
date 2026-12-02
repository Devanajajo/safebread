"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

// Mengecek versi pesanan tiap beberapa detik (ringan). Halaman baru di-refresh HANYA kalau ada perubahan.
// Berhenti saat tab tidak terlihat, dan langsung cek begitu tab dibuka lagi.
export function AutoRefresh({ active = true, every = 5000 }: { active?: boolean; every?: number }) {
  const router = useRouter();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (!active) return;
    let busy = false;

    async function cek() {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const r = await fetch("/api/pesanan/versi", { cache: "no-store" });
        if (!r.ok) return;
        const { v } = (await r.json()) as { v: string | null };
        if (v && last.current !== null && v !== last.current) router.refresh();
        if (v) last.current = v;
      } catch {
        // koneksi putus sebentar: coba lagi di putaran berikutnya
      } finally {
        busy = false;
      }
    }

    cek();
    const t = setInterval(cek, every);
    const onVisible = () => { if (!document.hidden) cek(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [active, every, router]);

  return null;
}
