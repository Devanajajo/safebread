import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "SafeBread — Roti bakar sampai kamar dalam 15 menit",
  description: "Pesan roti bakar hangat, diantar ke kos atau asrama UNAI dalam 15–20 menit. Gratis ongkir.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#F5A524" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <CartProvider>
          <Navbar />
          <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
          <footer className="mx-auto max-w-5xl px-4 pb-10 pt-4 text-sm text-stone-500">
            SafeBread — Universitas Advent Indonesia. Pesan sebelum kamu lapar banget.
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
