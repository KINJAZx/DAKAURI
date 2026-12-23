"use client";

import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { programArt } from "@/components/public/programArt";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HeroVillageShell } from "@/components/three/HeroVillageShell";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HomeMotion({
  landscape,
  intro,
  children,
}: {
  landscape: ReactNode;
  intro: ReactNode;
  children: ReactNode;
}) {
  const scope = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useGSAP(
    () => {
      if (reduced) return;
      const root = scope.current!;
      const hero = root.querySelector(".home-hero");
      const rail = root.querySelector(".showcase");

      // Atmospheric PeachWeb-style hero dive & multi-plane parallax
      gsap
        .timeline({
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
        })
        .to(".flying", { yPercent: 54, scale: 1.24, rotation: -1.6, ease: "none" }, 0)
        .to(".home-hero .mountains", { yPercent: 14, ease: "none" }, 0)
        .to(".home-hero .orb.a", { y: "-30vh", ease: "none" }, 0)
        .to(".home-hero .orb.b", { y: "-18vh", ease: "none" }, 0)
        .to(".home-hero .orb.c", { y: "-36vh", ease: "none" }, 0)
        .to(".hero-copy", { y: -38, opacity: 0.25, ease: "power1.out" }, 0.08)
        .to(".dive", { opacity: 1, ease: "power1.in" }, 0);

      // Staggered 3D program card rise
      gsap.from(".program-slot", {
        y: 78,
        scale: 0.96,
        stagger: 0.12,
        ease: "none",
        scrollTrigger: {
          trigger: ".program-deck",
          start: "top bottom",
          end: "top 38%",
          scrub: 0.55,
        },
      });

      // Diagonal interactive filmstrip showcase
      gsap.fromTo(
        ".filmstrip",
        { "--travel": "36%" },
        {
          "--travel": "-21%",
          ease: "none",
          scrollTrigger: { trigger: rail, start: "top bottom", end: "bottom top", scrub: 0.65 },
        },
      );
      gsap.fromTo(
        ".film-frame",
        { "--tilt": "-30deg" },
        {
          "--tilt": "-66deg",
          stagger: 0.032,
          ease: "none",
          scrollTrigger: { trigger: rail, start: "top bottom", end: "bottom top", scrub: 0.65 },
        },
      );

      // Smooth, reversible scroll elevation on lower editorial bands (never hidden at rest)
      const impactCards = root.querySelectorAll<HTMLElement>(".impact-grid article");
      if (impactCards.length) {
        gsap.from(impactCards, {
          y: 34,
          opacity: 0.72,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: ".impact-grid",
            start: "top 96%",
            end: "top 58%",
            scrub: 0.5,
          },
        });
      }

      const storyRows = root.querySelectorAll<HTMLElement>(".story-section .home-row");
      for (const row of storyRows) {
        gsap.from(row, {
          y: 28,
          opacity: 0.78,
          ease: "none",
          scrollTrigger: {
            trigger: row,
            start: "top 96%",
            end: "top 72%",
            scrub: 0.45,
          },
        });
      }

      const closing = root.querySelector<HTMLElement>(".connect");
      if (closing) {
        gsap.from(closing.children, {
          y: 26,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: closing,
            start: "top 95%",
            end: "top 62%",
            scrub: 0.5,
          },
        });
      }
    },
    { scope, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div className="daka-home" ref={scope} data-still={reduced}>
      <section className="home-hero" data-nav-tone="light" aria-label="Beranda">
        {landscape}
        <HeroVillageShell reduced={reduced} />
        <div className="veil" />
        <div className="dive" />
        {intro}
      </section>
      {children}
    </div>
  );
}

export function ProgramCard({
  slug,
  title,
  year,
  cover,
}: {
  slug: string;
  title: string;
  year: number;
  cover: { url: string; alt: string } | null;
}) {
  const model = programArt(slug);
  const [angle, setAngle] = useState(0);
  const [label, ...name] = title.split(": ");
  function tilt(event: PointerEvent<HTMLAnchorElement>) {
    const link = event.currentTarget;
    if (event.pointerType !== "mouse" || link.closest('[data-still="true"]')) return;
    const box = link.getBoundingClientRect();
    const x = (2 * (event.clientX - box.left)) / box.width - 1;
    const y = (2 * (event.clientY - box.top)) / box.height - 1;
    link.style.setProperty("--rx", -y * 8.5 + "deg");
    link.style.setProperty("--ry", x * 12.5 + "deg");
    link.style.setProperty("--mx", (x + 1) * 50 + "%");
    link.style.setProperty("--my", (y + 1) * 50 + "%");
    if (model) setAngle(Math.round(x * 2));
  }
  function reset(link: HTMLAnchorElement) {
    for (const key of ["--rx", "--ry", "--mx", "--my"]) link.style.removeProperty(key);
    setAngle(0);
  }
  return (
    <Link
      href={`/programs/${slug}`}
      className="program-slot"
      onPointerMove={tilt}
      onPointerLeave={(e) => reset(e.currentTarget)}
      onBlur={(e) => reset(e.currentTarget)}
    >
      <article className="program-face">
        {model ? (
          <img src={`/3d/${model}${angle || ""}.webp`} alt="" loading="lazy" width="840" height="700" />
        ) : cover ? (
          <img className="cover" src={cover.url} alt={cover.alt} loading="lazy" />
        ) : null}
        <div className="card-copy">
          <p>{name.length ? label : year}</p>
          <h3>{name.length ? name.join(": ") : title}</h3>
        </div>
        <span>
          Lihat program <ArrowUpRight />
        </span>
      </article>
    </Link>
  );
}
