"use client";

import { BrandLogo } from "@/components/layout/BrandLogo";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Image as ImageIcon,
  Inbox,
  Users,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import type { AuthenticatedAdmin } from "@/lib/auth/session";

const CONTENT_LINKS = [
  { href: "/admin/content/profile", label: "Profil Organisasi" },
  { href: "/admin/content/periods", label: "Periode Kepengurusan" },
  { href: "/admin/content/divisions", label: "Divisi" },
  { href: "/admin/content/officers", label: "Pengurus" },
  { href: "/admin/content/team-photos", label: "Foto Tim" },
  { href: "/admin/content/programs", label: "Program Kerja" },
  { href: "/admin/content/progress-notes", label: "Catatan Progres" },
  { href: "/admin/content/impact-metrics", label: "Metrik Dampak" },
  { href: "/admin/content/albums", label: "Album Dokumentasi" },
  { href: "/admin/content/photos", label: "Foto Galeri" },
  { href: "/admin/content/news", label: "Berita" },
  { href: "/admin/content/agendas", label: "Agenda Publik" },
  { href: "/admin/content/recruitment", label: "Rekrutmen" },
  { href: "/admin/content/download-file", label: "PDF Profil Organisasi" },
  { href: "/admin/content/site-settings", label: "Pengaturan Situs" },
];

export function AdminShell({
  admin,
  csrfToken,
  children,
}: {
  admin: AuthenticatedAdmin;
  csrfToken: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/v1/auth/logout", {
        method: "POST",
        headers: { "x-csrf-token": csrfToken },
      });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-ground/12 px-5 py-4">
          <BrandLogo surface="dark" className="mr-3 h-11 w-auto shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-bold text-ground">CMS UKM DAKAURI</p>
            <p className="text-xs text-ground/75">
              {admin.name} · {admin.role}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu samping"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ground lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navigasi CMS" className="space-y-1 p-3">
          <Link
            href="/admin"
            onClick={() => setSidebarOpen(false)}
            className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold ${
              pathname === "/admin"
                ? "bg-timber text-ink"
                : "text-ground/85 hover:bg-ground/10 hover:text-ground"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            <span>Dasbor</span>
          </Link>

          <Link
            href="/admin/inbox"
            onClick={() => setSidebarOpen(false)}
            className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold ${
              pathname.startsWith("/admin/inbox")
                ? "bg-timber text-ink"
                : "text-ground/85 hover:bg-ground/10 hover:text-ground"
            }`}
          >
            <Inbox className="h-4 w-4" aria-hidden="true" />
            <span>Pesan Masuk</span>
          </Link>

          <Link
            href="/admin/media"
            onClick={() => setSidebarOpen(false)}
            className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold ${
              pathname.startsWith("/admin/media")
                ? "bg-timber text-ink"
                : "text-ground/85 hover:bg-ground/10 hover:text-ground"
            }`}
          >
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            <span>Media &amp; Izin</span>
          </Link>

          {admin.role === "SuperAdmin" && (
            <Link
              href="/admin/accounts"
              onClick={() => setSidebarOpen(false)}
              className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold ${
                pathname.startsWith("/admin/accounts")
                  ? "bg-timber text-ink"
                  : "text-ground/85 hover:bg-ground/10 hover:text-ground"
              }`}
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>Akun Pengurus</span>
            </Link>
          )}

          <div className="pt-4 pb-1 px-3.5 text-xs font-semibold text-ground/60">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Konten CMS
            </span>
          </div>

          <div className="max-h-[45vh] space-y-0.5 overflow-y-auto pr-1">
            {CONTENT_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`block rounded-lg px-3.5 py-2 text-xs font-semibold ${
                    active
                      ? "bg-ground text-canopy"
                      : "text-ground/80 hover:bg-ground/10 hover:text-ground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      <div className="space-y-2 border-t border-ground/12 p-3">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-ground/20 px-3 py-2 text-xs font-semibold text-ground hover:bg-ground/10"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Lihat Situs Publik</span>
        </Link>
        <button
          type="button"
          disabled={loggingOut}
          onClick={handleLogout}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-ground/12 px-3 py-2 text-xs font-semibold text-ground hover:bg-red-700"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{loggingOut ? "Keluar…" : "Keluar"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 bg-canopy text-ground lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex bg-ink/70 lg:hidden">
          <aside className="w-72 max-w-[85vw] bg-canopy text-ground overscroll-contain">
            {navContent}
          </aside>
          <div className="flex-1" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-canopy/10 bg-ground px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Buka menu CMS"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-canopy/15 bg-surface text-canopy"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="flex items-center gap-2 font-display text-sm font-bold text-canopy">
            <BrandLogo className="h-8 w-auto" />
            CMS UKM DAKAURI
          </span>
          <span className="text-xs font-semibold text-emerald">{admin.role}</span>
        </header>

        <main id="konten-utama" className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
