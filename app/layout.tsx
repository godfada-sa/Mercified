import type { Metadata, Viewport } from "next";
import "./globals.css";
import { archivo, inter } from "./fonts";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
  ),
  title: {
    default: "MERCIFIED — Clinical-Grade Scrubs, Built For The Shift",
    template: "%s · MERCIFIED",
  },
  description:
    "MERCIFIED makes modern, clinical-grade hospital scrubs and medical apparel for men and women. 4-way antimicrobial stretch, fluid-repellent weave, seven utility pockets.",
  keywords: [
    "medical scrubs",
    "hospital scrubs",
    "clinical apparel",
    "scrub sets",
    "lab coats",
    "nursing uniforms",
    "MERCIFIED",
  ],
  openGraph: {
    title: "MERCIFIED — Built For The Shift",
    description:
      "Clinical-grade scrub sets engineered for 12-hour shifts. Four colorways. One orbital standard.",
    type: "website",
    images: ["/images/scrubs/apex-emerald.png"],
  },
  icons: {
    icon: [{ url: "/logo.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#09090B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-bone text-obsidian">{children}</body>
    </html>
  );
}
