import { NextRequest, NextResponse } from "next/server";
import { jsonError, NO_STORE_HEADERS, parsePositiveInt } from "@/lib/http/responses";
import { readPrivateStorageBytes } from "@/lib/media/pipeline";
import { getPubliclyServableImageAsset } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const assetId = parsePositiveInt(id);
    if (!assetId) {
      return jsonError(404, "MEDIA_NOT_FOUND", "Media tidak tersedia.");
    }

    const asset = await getPubliclyServableImageAsset(assetId);
    if (!asset) {
      return jsonError(404, "MEDIA_NOT_FOUND", "Media tidak tersedia.");
    }

    const bytes = await readPrivateStorageBytes(asset.storageKey);
    if (!bytes) {
      return jsonError(404, "MEDIA_NOT_FOUND", "Berkas media tidak ditemukan.");
    }

    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        ...NO_STORE_HEADERS,
        "Content-Type": "image/webp",
        "Content-Length": String(bytes.length),
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal mengambil media.");
  }
}
