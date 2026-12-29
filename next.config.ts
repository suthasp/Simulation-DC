import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Strict Mode สร้างฉากขนาดใหญ่ซ้ำสองรอบตอน dev จึงปิดไว้
  reactStrictMode: false,
  poweredByHeader: false,
};

export default nextConfig;
