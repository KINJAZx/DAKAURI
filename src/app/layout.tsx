import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { MotionProvider } from "@/components/motion/MotionPrimitives";
import { getAppOrigin } from "@/lib/env";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getAppOrigin()),
  title: {
    default: "UKM DAKAURI — Universitas Pembangunan Jaya",
    template: "%s · UKM DAKAURI UPJ",
  },
  description:
    "Situs resmi UKM DAKAURI (Dari Kami Untuk Negeri) Universitas Pembangunan Jaya: profil organisasi, program pengabdian masyarakat, portofolio dampak terverifikasi, dokumentasi, berita, dan kemitraan.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "UKM DAKAURI UPJ",
    title: "UKM DAKAURI — Dari Kami Untuk Negeri",
    description:
      "Merancang ruang dan membangun harapan bersama desa melalui pengabdian masyarakat berkelanjutan di Universitas Pembangunan Jaya.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0E3A2F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${bricolage.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-ground text-ink antialiased selection:bg-emerald/15 selection:text-canopy">
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-canopy focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-ground focus:shadow-lg"
        >
          Lewati ke konten utama
        </a>
        <MotionProvider>
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
