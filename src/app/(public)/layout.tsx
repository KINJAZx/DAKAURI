import React, { Suspense } from "react";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { NavigationProgressBar } from "@/components/motion/NavigationProgressBar";
import { Assistant } from "@/components/assistant/Assistant";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { poster } from "@/app/posterFont";
import "./public.css";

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
        <Assistant />
      </div>
    </SmoothScrollProvider>
  );
}
