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

      // The village sinks behind the terraces while the ink ground rises
      gsap
        .timeline({
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
        })
        .to(".flying", { yPercent: 46, scale: 1.12, ease: "none" }, 0)
        .to(".home-hero .sun", { yPercent: 38, ease: "none" }, 0)
        .to(".home-hero .terraces", { yPercent: 8, ease: "none" }, 0);

      // Program cards rise together. Phones use a swipe row, which must not move vertically
      if (matchMedia("(min-width: 600px) and (min-height: 560px)").matches) {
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
      }

      // Diagonal filmstrip travels while each frame turns
      const strip = { trigger: rail, start: "top bottom", end: "bottom top", scrub: 0.65 };
      gsap.fromTo(
        ".filmstrip",
        { "--travel": "29%" },
        { "--travel": "-29%", ease: "none", scrollTrigger: { ...strip } },
      );
      gsap.fromTo(
        ".film-frame",
        { "--tilt": "-30deg" },
        { "--tilt": "-66deg", stagger: 0.032, ease: "none", scrollTrigger: { ...strip } },
      );

      // Roof tiles are laid row by row
      for (const field of root.querySelectorAll<HTMLElement>(".tile-count svg")) {
        gsap.fromTo(
          field,
          { clipPath: "inset(0 0 100% 0)" },
          {
            clipPath: "inset(0 0 0% 0)",
            ease: "none",
            scrollTrigger: { trigger: field, start: "top 96%", end: "top 72%", scrub: 0.4 },
          },
        );
      }
    },
    { scope, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <div className="daka-home" ref={scope} data-still={reduced}>
      <section className="home-hero" data-nav-tone="light" aria-label="Beranda">
        {landscape}
        <HeroVillageShell reduced={reduced} />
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
          Lihat program <ArrowUpRight aria-hidden="true" />
        </span>
      </article>
    </Link>
  );
}
