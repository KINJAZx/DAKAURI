"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCurrentPath, participation, primary, publication } from "@/components/layout/siteLinks";

export function FooterNav() {
  const path = usePathname();
  return (
    <nav className="foot-nav" aria-labelledby="foot-nav-title">
      <h2 id="foot-nav-title">Jelajahi</h2>
      <ul>
        {[...primary, ...publication, ...participation].map(([href, label]) => (
          <li key={href}>
            <Link href={href} aria-current={isCurrentPath(href, path) ? "page" : undefined}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
