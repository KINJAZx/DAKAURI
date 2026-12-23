"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Ultra-fine emerald optical progress bar at the top edge of public pages.
 * Starts immediately on internal link click and completes cleanly on route settle.
 * Disabled automatically under prefers-reduced-motion.
 */
export function NavigationProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [state, setState] = useState<"idle" | "loading" | "finishing">("idle");
  const finishTimer = useRef<number | null>(null);
  const safetyTimer = useRef<number | null>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) {
        return;
      }
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const anchor = event.target instanceof Element ? event.target.closest("a") : null;
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;
      if (anchor.origin !== location.origin) return;
      if (anchor.pathname.startsWith("/admin") || anchor.pathname.startsWith("/api")) return;
      if (anchor.pathname === location.pathname && anchor.search === location.search) return;

      if (finishTimer.current) window.clearTimeout(finishTimer.current);
      if (safetyTimer.current) window.clearTimeout(safetyTimer.current);
      setState("loading");
      // Never remain stuck if navigation is aborted
      safetyTimer.current = window.setTimeout(() => setState("idle"), 5500);
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (finishTimer.current) window.clearTimeout(finishTimer.current);
      if (safetyTimer.current) window.clearTimeout(safetyTimer.current);
    };
  }, []);

  useEffect(() => {
    if (safetyTimer.current) {
      window.clearTimeout(safetyTimer.current);
      safetyTimer.current = null;
    }
    setState((prev) => {
      if (prev === "idle") return "idle";
      finishTimer.current = window.setTimeout(() => setState("idle"), 320);
      return "finishing";
    });
  }, [pathname, searchParams]);

  if (state === "idle") return null;

  return <div className="daka-route-progress" data-state={state} aria-hidden="true" />;
}
