"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { isCurrentPath, primary, publication } from "@/components/layout/siteLinks";

export function SiteHeader() {
  const path = usePathname();
  const header = useRef<HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenus = useCallback(() => {
    header.current?.querySelectorAll("details").forEach((menu) => {
      menu.open = false;
    });
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    closeMenus();

    const handleOutside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) closeMenus();
    };

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("focusin", handleOutside);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("focusin", handleOutside);
    };
  }, [path, closeMenus]);

  function navLink([href, label]: string[]) {
    return (
      <Link key={href} href={href} onClick={closeMenus} aria-current={isCurrentPath(href, path) ? "page" : undefined}>
        {label}
      </Link>
    );
  }

  return (
    <header
      ref={header}
      className="site-head"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          header.current?.querySelector<HTMLElement>("details[open] summary")?.focus();
          closeMenus();
        }
      }}
    >
      <Link className="daka-brand poster-type" href="/" aria-label="UKM DAKAURI, Beranda" onClick={closeMenus}>
        <BrandLogo />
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
