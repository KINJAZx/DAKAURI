import { PublicPage } from "@/components/public/PublicPage";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { formatDateId } from "@/lib/labels";
import { getPublicNewsBySlug, recordAnonymousVisit } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const story = await getPublicNewsBySlug(slug);
  if (!story) return { title: "Berita tidak ditemukan" };
  const desc = story.body
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
  return {
    title: story.title,
    description: desc,
    openGraph: {
      title: `${story.title} · UKM DAKAURI UPJ`,
      description: desc,
      type: "article",
      ...(story.featuredImage
        ? { images: [{ url: story.featuredImage.url, alt: story.featuredImage.alt }] }
        : {}),
    },
  };
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  await recordAnonymousVisit("/news/[slug]");
  const { slug } = await params;
  const story = await getPublicNewsBySlug(slug);
  if (!story) notFound();

  return (
    <article>
      <PublicPage
        art="kabar"
        detail
        intro={
          <>
            {" "}
            <Link href="/news" className="btn btn-subtle back-link">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Daftar Berita</span>
            </Link>
            <header className="mt-6">
              <span className="inline-block rounded-lg bg-surface px-3 py-1 text-xs font-semibold text-emerald">
                {story.category}
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-canopy sm:text-4xl">
                {story.title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-4 w-4 text-emerald" aria-hidden="true" />
                  {story.author}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-timber" aria-hidden="true" />
                  <time dateTime={story.publishDate}>{formatDateId(story.publishDate)}</time>
                </span>
              </div>
            </header>
          </>
        }
      >
        {story.featuredImage && (
          <figure className="depth-card mt-8 overflow-hidden rounded-3xl border border-canopy/12 bg-surface">
            <img
              src={story.featuredImage.url}
              alt={story.featuredImage.alt}
              width={story.featuredImage.width}
              height={story.featuredImage.height}
              className="h-auto w-full object-cover"
            />
          </figure>
        )}

        {/* Body HTML is strictly server-sanitized with sanitize-html on save */}
        <div
          className="prose-dakauri mt-10 max-w-none"
          dangerouslySetInnerHTML={{ __html: story.body }}
        />
      </PublicPage>
    </article>
  );
}
