"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const destination = useRef<string | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Reset only explicit page changes. Back, anchors and query filters own their positions.
  useLayoutEffect(() => {
    if (destination.current === path && !location.hash) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    }
    destination.current = null;

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    const settle = window.setTimeout(() => ScrollTrigger.refresh(), 360);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
    };
  }, [path]);

  useEffect(() => {
    function trackLink(event: MouseEvent) {
      if (event.button || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      destination.current =
        link && !link.target && link.origin === location.origin && link.pathname !== location.pathname
          ? link.pathname
          : null;
    }
    document.addEventListener("click", trackLink, true);
    const allowed = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    let lenis: Lenis | undefined;
    const tick = (time: number) => lenis?.raf(time * 1000);

    function stop() {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = undefined;
      lenisRef.current = null;
    }

    function sync() {
      stop();
      if (!allowed.matches) return;
      lenis = new Lenis({
        autoRaf: false,
        lerp: 0.078,
        wheelMultiplier: 0.94,
        smoothWheel: true,
        anchors: true,
        stopInertiaOnNavigate: true,
      });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    sync();
    allowed.addEventListener("change", sync);
    return () => {
      document.removeEventListener("click", trackLink, true);
      allowed.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return children;
}
