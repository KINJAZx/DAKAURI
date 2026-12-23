"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Track initial hydration at module scope so the very first SSR load renders
// immediately at opacity 1 (zero LCP delay, full no-JS compatibility), while
// every subsequent client-side page transition glides in smoothly like PeachWeb.
let hasHydratedPublicRoute = false;

export default function PublicTemplate({ children }: { children: React.ReactNode }) {
  const [animateEnter] = useState(() => {
    if (typeof window === "undefined") return false;
    if (!hasHydratedPublicRoute) return false;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    hasHydratedPublicRoute = true;
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!animateEnter) {
    return <div className="daka-route-frame">{children}</div>;
  }

  return (
    <motion.div
      className="daka-route-frame"
      initial={{ opacity: 0.04, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={() => ScrollTrigger.refresh()}
    >
      <motion.div
        className="daka-route-veil"
        aria-hidden="true"
        initial={{ opacity: 0.32 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      />
      {children}
    </motion.div>
  );
}
