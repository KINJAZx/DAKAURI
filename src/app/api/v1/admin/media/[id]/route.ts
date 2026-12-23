import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { mediaAsset } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth/session";
import { jsonError, NO_STORE_HEADERS, parsePositiveInt } from "@/lib/http/responses";
import { readPrivateStorageBytes } from "@/lib/media/pipeline";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi(req, { requireCsrf: false });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const assetId = parsePositiveInt(id);
  if (!assetId) return jsonError(404, "MEDIA_NOT_FOUND", "Media tidak ditemukan.");

  const [asset] = await db
    .select()
    .from(mediaAsset)
    .where(eq(mediaAsset.assetId, assetId))
    .limit(1);

  if (!asset || asset.state !== "Ready") {
    return jsonError(404, "MEDIA_NOT_FOUND", "Media tidak tersedia atau telah dicabut.");
  }

  const bytes = await readPrivateStorageBytes(asset.storageKey);
  if (!bytes) {
    return jsonError(404, "MEDIA_NOT_FOUND", "Berkas media tidak ditemukan.");
  }

  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      ...NO_STORE_HEADERS,
      "Content-Type": asset.kind === "PDF" ? "application/pdf" : "image/webp",
      "Content-Length": String(bytes.length),
      "X-Content-Type-Options": "nosniff",
    },
  });
}
