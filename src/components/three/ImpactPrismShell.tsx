"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ThreeErrorBoundary } from "./ThreeErrorBoundary";

const ImpactPrismCanvas = dynamic(() => import("./ImpactPrismCanvas"), {
  ssr: false,
  loading: () => null,
});

function StaticPrismFallback() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-24 w-24"
      aria-hidden="true"
    >
      <polygon
        points="60,10 105,60 60,110 15,60"
        fill="none"
        stroke="#147A58"
        strokeWidth="2"
      />
      <polygon points="60,32 85,60 60,88 35,60" fill="#C87A19" fillOpacity="0.88" />
    </svg>
  );
}

export function ImpactPrismShell() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);

    const el = ref.current;
    if (!el) return () => mq.removeEventListener("change", sync);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setVisible(entries[0].isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => {
      mq.removeEventListener("change", sync);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border border-canopy/10 bg-surface/80"
      aria-hidden="true"
    >
      {reduced || !visible ? (
        <StaticPrismFallback />
      ) : (
        <ThreeErrorBoundary fallback={<StaticPrismFallback />}>
          <ImpactPrismCanvas paused={!visible || reduced} />
        </ThreeErrorBoundary>
      )}
    </div>
  );
}
