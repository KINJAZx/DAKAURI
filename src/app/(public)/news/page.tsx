import { PublicPage } from "@/components/public/PublicPage";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { formatDateId } from "@/lib/labels";
import { getPublicNewsData, recordAnonymousVisit } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Berita & Kabar Kegiatan",
  description:
    "Kabar terbaru, laporan lapangan, dan informasi kegiatan UKM DAKAURI Universitas Pembangunan Jaya.",
};

export default async function NewsListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await recordAnonymousVisit("/news");
  const sp = await searchParams;
  const pageRaw = sp.page ? Number(sp.page) : 1;
  const page = Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1;

  const data = await getPublicNewsData(page);

  return (
    <PublicPage
      art="kabar"
      action="Baca berita"
      intro={
        <>
          <h1>Berita &amp; kabar</h1>
          <p>Ikuti cerita dari lapangan dan pengumuman terbaru DAKAURI.</p>
        </>
      }
    >
      {data.items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-canopy/12 bg-surface/60 p-10 text-center text-sm text-ink-muted">
          Tidak ada berita pada halaman ini.
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((story) => (
            <article
              key={story.contentId}
              className="depth-card flex flex-col overflow-hidden rounded-2xl border border-canopy/12 bg-ground"
            >
              {story.featuredImage ? (
                <div className="aspect-[3/2] overflow-hidden bg-surface">
                  <img
                    src={story.featuredImage.url}
                    alt={story.featuredImage.alt}
                    width={story.featuredImage.width}
                    height={story.featuredImage.height}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="art-cover" aria-hidden="true">
                  <img src="/3d/kabar.webp" alt="" loading="lazy" width="480" height="320" />
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                  <span className="font-semibold text-emerald">{story.category}</span>
                  <time dateTime={story.publishDate}>{formatDateId(story.publishDate)}</time>
                </div>
                <h2 className="mt-2 font-display text-lg font-bold text-canopy">
                  <Link href={`/news/${story.slug}`} className="hover:text-emerald">
                    {story.title}
                  </Link>
                </h2>
                <p className="mt-2 line-clamp-3 text-sm text-ink-muted">{story.excerpt}…</p>
                <div className="mt-auto pt-4 flex items-center justify-between text-xs text-ink-muted">
                  <span>Oleh {story.author}</span>
                  <Link href={`/news/${story.slug}`} className="btn btn-primary">
                    <span>Baca</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {data.totalPages > 1 && (
        <nav
          aria-label="Paginasi berita"
          className="mt-12 flex flex-wrap items-center justify-center gap-2"
        >
          {data.page > 1 && (
            <Link
              href={`/news?page=${data.page - 1}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-canopy/15 bg-ground px-4 text-sm font-semibold text-canopy hover:bg-surface"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Sebelumnya</span>
            </Link>
          )}

          {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/news?page=${p}`}
              aria-current={p === data.page ? "page" : undefined}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-xl text-sm font-semibold tabular-nums-strict ${
                p === data.page
                  ? "bg-canopy text-ground"
                  : "border border-canopy/15 bg-ground text-canopy hover:bg-surface"
              }`}
            >
              {p}
            </Link>
          ))}

          {data.page < data.totalPages && (
            <Link
              href={`/news?page=${data.page + 1}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-canopy/15 bg-ground px-4 text-sm font-semibold text-canopy hover:bg-surface"
            >
              <span>Berikutnya</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </nav>
      )}
    </PublicPage>
  );
}
