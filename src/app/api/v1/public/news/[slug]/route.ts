import { NextRequest } from "next/server";
import { jsonError, jsonOk } from "@/lib/http/responses";
import { getPublicNewsBySlug } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const story = await getPublicNewsBySlug(slug.trim().toLowerCase());
    if (!story) {
      return jsonError(404, "NEWS_NOT_FOUND", "Berita tidak ditemukan.");
    }
    return jsonOk(story);
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat detail berita.");
  }
}
