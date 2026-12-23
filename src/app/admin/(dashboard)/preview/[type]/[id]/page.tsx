import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { agenda, album, division, impactMetric, news, photo, program, progressNote } from "@/db/schema";
import { resolveAdminSession } from "@/lib/auth/session";
import { parsePositiveInt } from "@/lib/http/responses";
import { formatDateId, formatDateTimeWib, formatNumberId, PUBLISH_STATUS_LABELS } from "@/lib/labels";
import { ArrowLeft, Eye } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDraftPreviewPage({
  params,
}: {
  params: Promise<{ type: string; id: string }>;
}) {
  const session = await resolveAdminSession({ touch: false });
  if (!session) redirect("/admin/login");

  const { type, id } = await params;
  const numId = parsePositiveInt(id);
  if (!numId) notFound();

  if (type === "news") {
    const [story] = await db.select().from(news).where(eq(news.contentId, numId)).limit(1);
    if (!story) notFound();
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-timber/20 p-4 text-sm font-semibold text-canopy">
          <span className="inline-flex items-center gap-2">
            <Eye className="h-4 w-4" aria-hidden="true" />
            Pratinjau Pengurus ({PUBLISH_STATUS_LABELS[story.publishStatus]}) — tidak terindeks publik
          </span>
          <Link href="/admin/content/news" className="inline-flex items-center gap-1 underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke Berita
          </Link>
        </div>

        <article className="rounded-3xl border border-canopy/12 bg-ground p-8">
          <p className="text-xs font-semibold text-emerald">
            {story.category} · {formatDateId(story.publishDate)} · {story.author}
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-canopy">{story.title}</h1>
          {story.featuredImageId && (
            <img
              src={`/api/v1/admin/media/${story.featuredImageId}`}
              alt={story.featuredAlt ?? story.title}
              className="mt-6 max-h-96 w-full rounded-2xl object-cover"
            />
          )}
          <div className="prose-dakauri mt-6" dangerouslySetInnerHTML={{ __html: story.body }} />
        </article>
      </div>
    );
  }

  if (type === "programs") {
    const [row] = await db
      .select({ program, divisionName: division.name })
      .from(program)
      .innerJoin(division, eq(program.divisionId, division.divisionId))
      .where(eq(program.contentId, numId))
      .limit(1);
    if (!row) notFound();
    const [notes, metrics] = await Promise.all([
      db.select().from(progressNote).where(eq(progressNote.programId, numId)).orderBy(desc(progressNote.date)),
      db.select().from(impactMetric).where(eq(impactMetric.programId, numId)).orderBy(asc(impactMetric.metricId)),
    ]);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-timber/20 p-4 text-sm font-semibold text-canopy">
          <span>
            Pratinjau Program ({PUBLISH_STATUS_LABELS[row.program.publishStatus]})
          </span>
          <Link href="/admin/content/programs" className="inline-flex items-center gap-1 underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke Program
          </Link>
        </div>
        <article className="rounded-3xl border border-canopy/12 bg-ground p-8 space-y-5">
          <h1 className="font-display text-3xl font-extrabold text-canopy">{row.program.title}</h1>
          <p className="text-sm text-ink-muted">
            {row.divisionName} · {row.program.year} · {row.program.location}
          </p>
          <p className="text-sm leading-relaxed text-ink">{row.program.description}</p>
          {row.program.problemStatement && (
            <div className="rounded-xl bg-surface p-4 text-sm">
              <strong>Masalah:</strong> {row.program.problemStatement}
            </div>
          )}
          {row.program.activities && (
            <div className="rounded-xl bg-surface p-4 text-sm">
              <strong>Kegiatan:</strong> {row.program.activities}
            </div>
          )}
          <div>
            <h2 className="font-display text-lg font-bold text-canopy">
              Metrik ({metrics.length})
            </h2>
            <ul className="mt-2 space-y-1 text-sm">
              {metrics.map((m) => (
                <li key={m.metricId}>
                  {m.metricName}: <strong>{formatNumberId(m.value)} {m.unit}</strong> ({m.year}) — {m.dataSource}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-canopy">
              Catatan Progres ({notes.length})
            </h2>
            <ul className="mt-2 space-y-1 text-sm">
              {notes.map((n) => (
                <li key={n.noteId}>
                  <strong>{n.date}:</strong> {n.body}
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    );
  }

  if (type === "agendas") {
    const [row] = await db.select().from(agenda).where(eq(agenda.contentId, numId)).limit(1);
    if (!row) notFound();
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-2xl bg-timber/20 p-4 text-sm font-semibold text-canopy">
          <span>Pratinjau Agenda ({PUBLISH_STATUS_LABELS[row.publishStatus]})</span>
          <Link href="/admin/content/agendas" className="underline">Kembali</Link>
        </div>
        <article className="rounded-3xl border border-canopy/12 bg-ground p-8">
          <h1 className="font-display text-2xl font-bold text-canopy">{row.title}</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {formatDateTimeWib(row.eventDateTime)} · {row.location}
          </p>
        </article>
      </div>
    );
  }

  if (type === "albums") {
    const [alb] = await db.select().from(album).where(eq(album.albumId, numId)).limit(1);
    if (!alb) notFound();
    const photos = await db.select().from(photo).where(eq(photo.albumId, numId)).orderBy(asc(photo.photoId));
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-2xl bg-timber/20 p-4 text-sm font-semibold text-canopy">
          <span>Pratinjau Album ({PUBLISH_STATUS_LABELS[alb.publishStatus]})</span>
          <Link href="/admin/content/albums" className="underline">Kembali</Link>
        </div>
        <div className="rounded-3xl border border-canopy/12 bg-ground p-8">
          <h1 className="font-display text-2xl font-bold text-canopy">{alb.activityName}</h1>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {photos.map((p) => (
              <div key={p.photoId} className="overflow-hidden rounded-xl border border-canopy/12">
                <img
                  src={`/api/v1/admin/media/${p.assetId}`}
                  alt={p.altText}
                  className="aspect-[3/2] w-full object-cover"
                />
                <div className="p-3 text-xs">
                  <p className="font-semibold">{p.caption || p.altText}</p>
                  <p className="mt-1 text-ink-muted">
                    Izin foto: {p.publicationConsent ? "Disetujui" : "Belum disetujui"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  notFound();
}
