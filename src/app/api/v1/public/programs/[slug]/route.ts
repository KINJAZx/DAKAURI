import { NextRequest } from "next/server";
import { jsonError, jsonOk } from "@/lib/http/responses";
import { getPublicProgramBySlug } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const item = await getPublicProgramBySlug(slug.trim().toLowerCase());
    if (!item) {
      return jsonError(404, "PROGRAM_NOT_FOUND", "Program tidak ditemukan.");
    }
    return jsonOk(item);
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat detail program.");
  }
}
