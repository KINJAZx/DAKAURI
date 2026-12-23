"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useInView, useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function ArchitecturalReveal({
  children,
  delay = 0,
  y = 18,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollStoryBand({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useGSAP(
    () => {
      if (prefersReduced || !containerRef.current) return;
      const cards = containerRef.current.querySelectorAll<HTMLElement>("[data-story-card]");
      if (cards.length === 0) return;

      gsap.fromTo(
        cards,
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    },
    { scope: containerRef, dependencies: [prefersReduced] }
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

export function AnimatedMetricNumber({
  value,
  unit,
}: {
  value: string | number;
  unit: string;
}) {
  const num = Number(value);
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const [display, setDisplay] = useState<number>(Number.isFinite(num) ? num : 0);

  useEffect(() => {
    if (!Number.isFinite(num) || prefersReduced || !isInView) {
      setDisplay(num);
      return;
    }

    const start = performance.now();
    const duration = 700;
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(num * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(num);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, num, prefersReduced]);

  const formatted = Number.isFinite(num)
    ? new Intl.NumberFormat("id-ID", {
        maximumFractionDigits: Number.isInteger(num) ? 0 : 2,
      }).format(Number.isInteger(num) ? Math.round(display) : display)
    : String(value);

  return (
    <span ref={ref} className="tabular-nums-strict inline-flex items-baseline gap-1.5">
      <span className="font-display text-3xl font-bold tracking-tight text-canopy sm:text-4xl">
        {formatted}
      </span>
      <span className="text-sm font-medium text-ink-muted">{unit}</span>
    </span>
  );
}

export function FilterTabPill({
  active,
  layoutId,
  label,
  onClick,
}: {
  active: boolean;
  layoutId: string;
  label: string;
  onClick: () => void;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`relative min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
        active ? "text-ground" : "text-ink hover:bg-surface"
      }`}
    >
      {active && (
        <motion.span
          layoutId={prefersReduced ? undefined : layoutId}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { type: "spring", stiffness: 420, damping: 32 }
          }
          className="absolute inset-0 -z-10 rounded-full bg-canopy"
        />
      )}
      <span>{label}</span>
    </button>
  );
}
