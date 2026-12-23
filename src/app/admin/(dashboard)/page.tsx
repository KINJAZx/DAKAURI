import Link from "next/link";
import { redirect } from "next/navigation";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import {
  album,
  inboxMessage,
  mediaAsset,
  news,
  pageVisitDaily,
  program,
} from "@/db/schema";
import { resolveAdminSession } from "@/lib/auth/session";
import { ArrowRight, BarChart3, FilePlus2, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  // The layout renders in parallel with this page, so its redirect does not protect the data below.
  const session = await resolveAdminSession({ touch: false });
  if (!session) redirect("/admin/login");

  const [progCount, newsCount, albumCount, mediaCount, inboxStats, visitRows] =
    await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(program),
      db.select({ count: sql<number>`count(*)::int` }).from(news),
      db.select({ count: sql<number>`count(*)::int` }).from(album),
      db.select({ count: sql<number>`count(*)::int` }).from(mediaAsset),
      db
        .select({
          status: inboxMessage.status,
          count: sql<number>`count(*)::int`,
        })
        .from(inboxMessage)
        .groupBy(inboxMessage.status),
      db
        .select({
          routeTemplate: pageVisitDaily.routeTemplate,
          total: sql<number>`sum(${pageVisitDaily.visitCount})::int`,
        })
        .from(pageVisitDaily)
        .groupBy(pageVisitDaily.routeTemplate),
    ]);

  const newInbox = inboxStats.find((s) => s.status === "New")?.count ?? 0;
  const totalVisits = visitRows.reduce((acc, r) => acc + r.total, 0);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-canopy">Dasbor Pengurus</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Selamat datang, <strong>{session.admin.name}</strong> ({session.admin.role}). Kelola seluruh konten publik UKM DAKAURI tanpa menyentuh kode.
          </p>
        </div>
        <Link
          href="/admin/content/news"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-canopy px-5 py-2.5 text-sm font-semibold text-ground hover:bg-emerald"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>Tulis Berita Baru</span>
        </Link>
      </header>

      {/* Summary metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-canopy/12 bg-surface/65 p-5">
          <p className="text-xs font-semibold text-ink-muted">Total Program</p>
          <p className="mt-2 font-display text-3xl font-bold text-canopy tabular-nums-strict">
            {progCount[0]?.count ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-canopy/12 bg-surface/65 p-5">
          <p className="text-xs font-semibold text-ink-muted">Total Berita</p>
          <p className="mt-2 font-display text-3xl font-bold text-canopy tabular-nums-strict">
            {newsCount[0]?.count ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-canopy/12 bg-surface/65 p-5">
          <p className="text-xs font-semibold text-ink-muted">Album &amp; Aset Media</p>
          <p className="mt-2 font-display text-3xl font-bold text-canopy tabular-nums-strict">
            {albumCount[0]?.count ?? 0}{" "}
            <span className="text-sm font-medium text-ink-muted">
              ({mediaCount[0]?.count ?? 0} aset)
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-timber/40 bg-timber/12 p-5">
          <p className="text-xs font-semibold text-canopy">Pesan Masuk Baru</p>
          <p className="mt-2 font-display text-3xl font-bold text-canopy tabular-nums-strict">
            {newInbox}
          </p>
          <Link
            href="/admin/inbox"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald hover:underline"
          >
            <span>Buka Kotak Masuk</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Quick Workflows & Anonymous Visit Telemetry (INT-05) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-canopy/12 bg-ground p-6 lg:col-span-7">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-canopy">Alur Cepat Pengurus</h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { href: "/admin/content/programs", title: "Program & Portofolio", desc: "Kelola program unggulan & metrik" },
              { href: "/admin/media", title: "Media & Izin Publikasi", desc: "Unggah WebP/PDF atau cabut izin" },
              { href: "/admin/content/officers", title: "Struktur Pengurus", desc: "Atur periode & persetujuan potret" },
              { href: "/admin/inbox", title: "Tindak Lanjut Kemitraan", desc: "Pantau pesan masuk & riwayat status" },
            ].map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="rounded-xl border border-canopy/12 bg-surface/50 p-4 transition-colors hover:border-emerald hover:bg-surface"
              >
                <p className="font-display text-sm font-bold text-canopy">{card.title}</p>
                <p className="mt-1 text-xs text-ink-muted">{card.desc}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-canopy/12 bg-ground p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-emerald" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-canopy">
                Kunjungan Anonim (INT-05)
              </h2>
            </div>
            <span className="tabular-nums-strict rounded-md bg-surface px-2.5 py-1 text-xs font-bold text-canopy">
              {totalVisits} total
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Hanya menghitung agregat kunjungan per templat rute tanpa pengenal pengunjung.
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {visitRows.length === 0 ? (
              <li className="text-xs text-ink-muted">Belum ada kunjungan tercatat.</li>
            ) : (
              visitRows.map((v) => (
                <li
                  key={v.routeTemplate}
                  className="flex items-center justify-between rounded-lg bg-surface/60 px-3 py-2 text-xs"
                >
                  <code className="font-medium text-canopy">{v.routeTemplate}</code>
                  <span className="tabular-nums-strict font-bold text-emerald">{v.total}</span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
