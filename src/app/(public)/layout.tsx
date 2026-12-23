import React, { Suspense } from "react";
import { Bricolage_Grotesque } from "next/font/google";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { NavigationProgressBar } from "@/components/motion/NavigationProgressBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import "./public.css";

// The width axis gives public headings their narrow poster shape. The CMS keeps the root font.
const poster = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-poster",
  display: "swap",
});

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScrollProvider>
      <div data-dakauri-public className={`${poster.variable} flex min-h-screen flex-col`}>
        <Suspense fallback={null}>
          <NavigationProgressBar />
        </Suspense>
        <SiteHeader />
        <main id="konten-utama" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>
    </SmoothScrollProvider>
  );
}
