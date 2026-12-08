import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SI-GIZI CERDAS | Sistem Informasi Gizi Terintegrasi",
  description:
    "Sistem Informasi Gizi Terintegrasi, Edukasi, Monitoring PMT Lokal, dan Skrining WHO Otomatis (SI-PENDEKAR 2.0)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
