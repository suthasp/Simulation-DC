import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Data Center Operation',
  description: 'ระบบจำลอง 3 มิติ TOC-RST: หม้อแปลง Generator และอาคาร MSC',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // ฉาก 3 มิติเปลี่ยน lang ตามภาษาที่ผู้ใช้เลือก
    <html lang="th" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* ใช้ <link> แทน next/font เพราะป้ายที่วาดใน canvas อ้างชื่อฟอนต์ "Noto Sans Thai" ตรง ๆ */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600&family=Noto+Sans+Thai:wght@400;600;800&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
