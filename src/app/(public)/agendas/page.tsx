import { PublicPage } from "@/components/public/PublicPage";
import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, MapPin, ExternalLink } from "lucide-react";
import { CalendarSheet } from "@/components/public/Motif";
import { formatDateTimeWib } from "@/lib/labels";
import { getPublicAgendasData, recordAnonymousVisit } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Agenda Publik",
  description:
    "Jadwal agenda mendatang dan arsip kegiatan publik UKM DAKAURI Universitas Pembangunan Jaya.",
};

export default async function AgendasPage({
  searchParams,
}: {
  searchParams: Promise<{ archived?: string }>;
}) {
  await recordAnonymousVisit("/agendas");
  const sp = await searchParams;
  const archived = sp.archived === "true";

  const data = await getPublicAgendasData(archived);

  return (
    <PublicPage
      art="agenda"
      action="Lihat jadwal"
      intro={
        <>
          <h1>Agenda kegiatan</h1>
          <p>
            Temukan jadwal dan lokasi kegiatan atau buka arsip acara sebelumnya. Semua waktu dalam WIB.
          </p>
        </>
      }
    >
      <nav className="mt-8 flex flex-wrap gap-2" aria-label="Pilih waktu agenda">
        <Link
          href="/agendas?archived=false"
          scroll={false}
          aria-current={!archived ? "page" : undefined}
          className={`inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
            !archived
              ? "bg-canopy text-ground"
              : "border border-canopy/15 bg-ground text-canopy hover:bg-surface"
          }`}
        >
          Mendatang
        </Link>
        <Link
          href="/agendas?archived=true"
          scroll={false}
          aria-current={archived ? "page" : undefined}
          className={`inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
            archived
              ? "bg-canopy text-ground"
              : "border border-canopy/15 bg-ground text-canopy hover:bg-surface"
          }`}
        >
          Arsip
        </Link>
      </nav>

      {data.items.length === 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-8 rounded-2xl border border-canopy/12 bg-surface/60 p-10 text-center text-sm text-ink-muted"
        >
          {archived ? "Belum ada agenda terarsip." : "Belum ada agenda mendatang yang dijadwalkan."}
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {data.items.map((item) => (
            <article
              key={item.contentId}
              className="depth-card agenda-row rounded-2xl bg-ground p-6"
            >
              <CalendarSheet date={item.eventDateTime} />
              <div className="min-w-0 flex-1 basis-64">
                <span className="inline-block rounded-md bg-surface px-2.5 py-1 text-xs font-semibold text-emerald">
                  {item.divisionName}
                </span>
                <h2 className="mt-2 font-display text-xl font-bold text-canopy">{item.title}</h2>
                <div className="mt-2 flex flex-wrap gap-4 text-sm text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-timber" aria-hidden="true" />
                    <time dateTime={item.eventDateTime}>{formatDateTimeWib(item.eventDateTime)}</time>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-emerald" aria-hidden="true" />
                    {item.location}
                  </span>
                </div>
              </div>

              {item.link && !archived && (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  <span>Tautan Acara</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </PublicPage>
  );
}
