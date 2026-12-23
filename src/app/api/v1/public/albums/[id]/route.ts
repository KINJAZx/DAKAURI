import { NextRequest } from "next/server";
import { jsonError, jsonOk, parsePositiveInt } from "@/lib/http/responses";
import { getPublicAlbumById } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const albumId = parsePositiveInt(id);
    if (!albumId) {
      return jsonError(404, "ALBUM_NOT_FOUND", "Album tidak ditemukan.");
    }
    const data = await getPublicAlbumById(albumId);
    if (!data) {
      return jsonError(404, "ALBUM_NOT_FOUND", "Album tidak tersedia.");
    }
    return jsonOk(data);
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat detail album.");
  }
}
