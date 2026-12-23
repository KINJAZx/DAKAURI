import { programArt } from "@/components/public/programArt";
import { PublicPage } from "@/components/public/PublicPage";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, Calendar, MapPin, Images } from "lucide-react";
import { formatDateId, formatNumberId, PROGRAM_STATUS_LABELS } from "@/lib/labels";
import { getPublicProgramBySlug, recordAnonymousVisit } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublicProgramBySlug(slug);
  if (!item) {
    return { title: "Program tidak ditemukan" };
  }
  return {
    title: item.title,
    description: item.description.slice(0, 160),
    openGraph: {
      title: `${item.title} · UKM DAKAURI UPJ`,
      description: item.description.slice(0, 160),
      type: "article",
      ...(item.cover ? { images: [{ url: item.cover.url, alt: item.cover.alt }] } : {}),
    },
  };
}

export default async function ProgramDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  await recordAnonymousVisit("/programs/[slug]");
  const { slug } = await params;
  const item = await getPublicProgramBySlug(slug);
  if (!item) notFound();

  return (
    <PublicPage
      art={programArt(slug) ?? "buku"}
      detail
      intro={
        <>
          <Link href="/programs" className="btn btn-subtle back-link">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Daftar Program</span>
          </Link>
          <header className="mt-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="tabular-nums-strict rounded-md bg-canopy px-3 py-1 text-ground">
                {item.year}
              </span>
              <span className="rounded-md bg-surface px-3 py-1 text-canopy">
                {PROGRAM_STATUS_LABELS[item.status] ?? item.status}
              </span>
              <span className="rounded-md border border-canopy/15 px-3 py-1 text-ink-muted">
                {item.divisionName}
              </span>
              {item.isFeatured && (
                <span className="inline-flex items-center gap-1 rounded-md bg-timber px-3 py-1 text-ink">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  Portofolio Unggulan
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-canopy sm:text-5xl">
              {item.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-5 text-sm text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-timber" aria-hidden="true" />
                {item.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-emerald" aria-hidden="true" />
                {formatDateId(item.startDate)}
                {item.endDate ? ` sampai ${formatDateId(item.endDate)}` : " (berlangsung)"}
              </span>
            </div>
          </header>
        </>
      }
    >
      {item.cover && (
        <figure className="depth-card mt-8 overflow-hidden rounded-3xl border border-canopy/12 bg-surface">
          <img
            src={item.cover.url}
            alt={item.cover.alt}
            width={item.cover.width}
            height={item.cover.height}
            className="h-auto w-full object-cover"
          />
        </figure>
      )}

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="depth-card rounded-2xl border border-canopy/12 bg-ground p-6 md:col-span-2">
          <h2 className="font-display text-xl font-bold text-canopy">Ringkasan Program</h2>
          <p className="mt-3 leading-relaxed text-ink-muted">{item.description}</p>
        </div>

        {item.problemStatement && (
          <div className="depth-card rounded-2xl border border-canopy/12 bg-surface/65 p-6">
            <h2 className="font-display text-lg font-bold text-canopy">Latar Belakang Masalah</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink">{item.problemStatement}</p>
          </div>
        )}

        {item.activities && (
          <div className="depth-card rounded-2xl border border-canopy/12 bg-surface/65 p-6">
            <h2 className="font-display text-lg font-bold text-canopy">Rangkaian Kegiatan</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink">{item.activities}</p>
          </div>
        )}
      </section>

      {/* Impact Metrics with Data Sources */}
      {item.impactMetrics.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-canopy">Metrik Dampak Terverifikasi</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {item.impactMetrics.map((m) => (
              <div
                key={m.metricId}
                className="depth-card flex flex-col justify-between rounded-2xl border border-canopy/12 bg-surface/60 p-5"
              >
                <div>
                  <p className="tabular-nums-strict font-display text-3xl font-bold text-canopy">
                    {formatNumberId(m.value)}{" "}
                    <span className="text-sm font-medium text-ink-muted">{m.unit}</span>
                  </p>
                  <p className="mt-2 font-display text-sm font-bold text-ink">{m.metricName}</p>
                </div>
                <p className="mt-4 border-t border-canopy/10 pt-3 text-xs text-ink-muted">
                  Sumber data {m.year}: {m.dataSource}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Progress Notes (newest first) */}
      {item.progressNotes.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-canopy">Catatan Progres</h2>
          <ol className="mt-5 space-y-4 border-l-2 border-emerald/35 pl-5">
            {item.progressNotes.map((note) => (
              <li
                key={note.noteId}
                className="depth-card rounded-2xl border border-canopy/10 bg-ground p-5"
              >
                <time dateTime={note.date} className="text-xs font-semibold text-emerald">
                  {formatDateId(note.date)}
                </time>
                <p className="mt-2 text-sm leading-relaxed text-ink">{note.body}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Linked Published Albums */}
      {item.albums.length > 0 && (
        <section className="mt-12">
          <div className="flex items-center gap-2">
            <Images className="h-5 w-5 text-emerald" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-canopy">Album Dokumentasi Terkait</h2>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {item.albums.map((alb) => (
              <Link
                key={alb.albumId}
                href={`/documentation/${alb.albumId}`}
                className="depth-card group overflow-hidden rounded-2xl border border-canopy/12 bg-ground transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[3/2] overflow-hidden bg-surface">
                  <img
                    src={alb.cover.url}
                    alt={alb.cover.alt}
                    width={alb.cover.width}
                    height={alb.cover.height}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-base font-bold text-canopy group-hover:text-emerald">
                    {alb.activityName}
                  </h3>
                  <p className="mt-1 text-xs text-ink-muted">
                    {formatDateId(alb.activityDate)}, {alb.photoCount} foto berizin
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </PublicPage>
  );
}
