import { PublicPage } from "@/components/public/PublicPage";
import type { Metadata } from "next";
import Link from "next/link";
import { Images, Calendar } from "lucide-react";
import { formatDateId } from "@/lib/labels";
import { getPublicAlbumsData, recordAnonymousVisit } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dokumentasi Kegiatan",
  description:
    "Galeri album foto kegiatan lapangan UKM DAKAURI UPJ yang telah diverifikasi izin publikasi dan teks alternatifnya.",
};

export default async function DocumentationPage() {
  await recordAnonymousVisit("/documentation");
  const albums = await getPublicAlbumsData();

  return (
    <PublicPage
      art="kamera"
      action="Jelajahi album"
      intro={
        <>
          <h1>Dokumentasi</h1>
          <p>Lihat momen kebersamaan relawan dan warga desa dalam setiap album kegiatan.</p>
        </>
      }
    >
      {albums.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-canopy/12 bg-surface/60 p-10 text-center text-sm text-ink-muted">
          Belum ada album dokumentasi yang tersedia saat ini.
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {albums.map((alb) => (
            <article
              key={alb.albumId}
              className="depth-card group overflow-hidden rounded-2xl border border-canopy/12 bg-ground transition-transform duration-300 hover:-translate-y-1"
            >
              <Link href={`/documentation/${alb.albumId}`} className="block">
                <div className="relative aspect-[3/2] overflow-hidden bg-surface">
                  <img
                    src={alb.cover.url}
                    alt={alb.cover.alt}
                    width={alb.cover.width}
                    height={alb.cover.height}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="tabular-nums-strict absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-canopy/90 px-3 py-1 text-xs font-semibold text-ground">
                    <Images className="h-3.5 w-3.5" aria-hidden="true" />
                    {alb.photoCount} foto
                  </span>
                </div>
                <div className="p-5">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                    <Calendar className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                    <time dateTime={alb.activityDate}>{formatDateId(alb.activityDate)}</time>
                  </p>
                  <h2 className="mt-2 font-display text-lg font-bold text-canopy group-hover:text-emerald">
                    {alb.activityName}
                  </h2>
                  {alb.program && (
                    <p className="mt-2 text-xs font-semibold text-emerald">
                      Terkait: {alb.program.title}
                    </p>
                  )}
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </PublicPage>
  );
}
