import { PublicPage } from "@/components/public/PublicPage";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ArrowUpRight } from "lucide-react";
import { GalleryLightbox } from "@/components/public/GalleryLightbox";
import { parsePositiveInt } from "@/lib/http/responses";
import { formatDateId } from "@/lib/labels";
import { getPublicAlbumById, recordAnonymousVisit } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numId = parsePositiveInt(id);
  if (!numId) return { title: "Album tidak ditemukan" };
  const alb = await getPublicAlbumById(numId);
  if (!alb) return { title: "Album tidak ditemukan" };
  return {
    title: alb.activityName,
    description: `Album dokumentasi ${alb.activityName} (${alb.photos.length} foto berizin) UKM DAKAURI UPJ.`,
  };
}

export default async function AlbumDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await recordAnonymousVisit("/documentation/[id]");
  const { id } = await params;
  const albumId = parsePositiveInt(id);
  if (!albumId) notFound();

  const albumData = await getPublicAlbumById(albumId);
  if (!albumData) notFound();

  return (
    <PublicPage
      art="kamera"
      detail
      intro={
        <>
          <Link href="/documentation" className="btn btn-subtle back-link">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Dokumentasi</span>
          </Link>
          <header className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted">
                <Calendar className="h-4 w-4 text-emerald" aria-hidden="true" />
                <time dateTime={albumData.activityDate}>{formatDateId(albumData.activityDate)}</time>
                <span>·</span>
                <span className="tabular-nums-strict">{albumData.photos.length} foto berizin</span>
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-canopy sm:text-4xl">
                {albumData.activityName}
              </h1>
            </div>

            {albumData.program && (
              <Link href={`/programs/${albumData.program.slug}`} className="btn btn-primary">
                <span>Program: {albumData.program.title}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </header>
        </>
      }
    >
      <div className="mt-10">
        <GalleryLightbox photos={albumData.photos} />
      </div>
    </PublicPage>
  );
}
