import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { news, program } from "@/db/schema";
import { getAppOrigin } from "@/lib/env";
import { getPublicAlbumsData } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getAppOrigin();
  const staticRoutes = [
    "",
    "/about",
    "/programs",
    "/documentation",
    "/news",
    "/agendas",
    "/join",
    "/partnership",
  ].map((p) => ({
    url: `${origin}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1.0 : 0.8,
  }));

  const [publishedPrograms, publishedNews, eligibleAlbums] = await Promise.all([
    db
      .select({ slug: program.slug, updatedAt: program.updatedAt })
      .from(program)
      .where(eq(program.publishStatus, "Published")),
    db
      .select({ slug: news.slug, updatedAt: news.updatedAt })
      .from(news)
      .where(eq(news.publishStatus, "Published")),
    getPublicAlbumsData(),
  ]);

  return [
    ...staticRoutes,
    ...publishedPrograms.map((p) => ({
      url: `${origin}/programs/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
    ...publishedNews.map((n) => ({
      url: `${origin}/news/${n.slug}`,
      lastModified: n.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...eligibleAlbums.map((a) => ({
      url: `${origin}/documentation/${a.albumId}`,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
  ];
}
