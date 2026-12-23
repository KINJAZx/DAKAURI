"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";

const primary = [
  ["/", "Beranda"],
  ["/about", "Tentang kami"],
  ["/programs", "Program"],
];
const publication = [
  ["/documentation", "Dokumentasi"],
  ["/news", "Berita"],
  ["/agendas", "Agenda"],
];

export function SiteHeader() {
  const path = usePathname();
  const header = useRef<HTMLElement>(null);
  const [tone, setTone] = useState<"light" | "dark">("light");
  const [away, setAway] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  const closeMenus = useCallback(() => {
    header.current?.querySelectorAll("details").forEach((menu) => {
      menu.open = false;
    });
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    closeMenus();

    let rafId = 0;
    let lastY = window.scrollY;

    const measureTone = () => {
      rafId = 0;
      const headEl = header.current;
      const root = document.querySelector("[data-dakauri-public]");
      if (!headEl || !root) return;

      const y = window.scrollY;
      setSolid(y >= 80);
      if (y < 80) setAway(false);
      else if (Math.abs(y - lastY) > 6) setAway(y > lastY && !headEl.querySelector("details[open]"));
      if (Math.abs(y - lastY) > 6) lastY = y;

      const probeY = headEl.offsetHeight * 0.52;
      const zones = root.querySelectorAll<HTMLElement>("[data-nav-tone]");

      let detected: "light" | "dark" = "light";
      for (const zone of zones) {
        const rect = zone.getBoundingClientRect();
        if (rect.height <= 0) continue;
        if (rect.top <= probeY && rect.bottom > probeY) {
          const val = zone.dataset.navTone;
          if (val === "dark" || val === "light") {
            detected = val;
          }
          // On Home hero, switch to white once the dark ground arrives behind the navbar
          if (zone.classList.contains("home-hero") && rect.height > 0) {
            const scrolledRatio = -rect.top / rect.height;
            if (scrolledRatio >= 0.58) {
              detected = "dark";
            }
          }
        }
      }

      setTone((prev) => (prev === detected ? prev : detected));
    };

    const scheduleMeasure = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(measureTone);
    };

    const handleOutside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) closeMenus();
    };

    // Measure immediately and again after route transition / layout settles
    measureTone();
    const t1 = window.setTimeout(measureTone, 140);
    const t2 = window.setTimeout(measureTone, 520);

    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("focusin", handleOutside);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("scroll", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("focusin", handleOutside);
    };
  }, [path, closeMenus]);

  function navLink([href, label]: string[]) {
    const isCurrent = href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
    return (
      <Link key={href} href={href} onClick={closeMenus} aria-current={isCurrent ? "page" : undefined}>
        {label}
      </Link>
    );
  }

  return (
    <header
      ref={header}
      className="site-head"
      data-tone={tone}
      data-away={away}
      data-solid={solid}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          header.current?.querySelector<HTMLElement>("details[open] summary")?.focus();
          closeMenus();
        }
      }}
    >
      <Link className="daka-brand poster-type" href="/" aria-label="UKM DAKAURI, Beranda" onClick={closeMenus}>
        <span className="brand-emblem">
          <BrandLogo />
          <BrandLogo surface="dark" />
        </span>
        DAKAURI
      </Link>

      <nav className="daka-nav" aria-label="Navigasi utama">
        {primary.map(navLink)}
        <details>
          <summary>
            Publikasi <ChevronDown size={15} aria-hidden="true" />
          </summary>
          <div className="daka-panel">{publication.map(navLink)}</div>
        </details>
      </nav>

      <div className="daka-actions">
        <Link className="btn btn-nav-secondary" href="/join">
          Bergabung
        </Link>
        <Link className="btn btn-nav-primary" href="/partnership">
          Kemitraan
        </Link>
      </div>

      <details
        className="daka-small"
        onToggle={(event) => setMobileOpen(event.currentTarget.open)}
      >
        <summary
          className="daka-burger"
          aria-label={mobileOpen ? "Tutup navigasi" : "Buka navigasi"}
        >
          <span className="bar" aria-hidden="true" />
          <span className="bar" aria-hidden="true" />
        </summary>
        <nav className="daka-panel" aria-label="Navigasi ponsel" data-lenis-prevent>
          {primary.map(navLink)}
          <div className="daka-panel-sep" aria-hidden="true" />
          {publication.map(navLink)}
          <div className="daka-panel-sep" aria-hidden="true" />
          <div className="daka-panel-actions">
            <Link className="btn btn-outline" href="/join" onClick={closeMenus}>
              Bergabung
            </Link>
            <Link className="btn btn-primary" href="/partnership" onClick={closeMenus}>
              Kemitraan
            </Link>
          </div>
        </nav>
      </details>
    </header>
  );
}
