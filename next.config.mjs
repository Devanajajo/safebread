/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  // Screenshot bukti transaksi dikirim lewat server action (batas bawaan 1 MB terlalu kecil).
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};
export default nextConfig;
