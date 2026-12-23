import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { downloadFile, mediaAsset } from "@/db/schema";
import { jsonError, NO_STORE_HEADERS } from "@/lib/http/responses";
import { readPrivateStorageBytes } from "@/lib/media/pipeline";
import { sanitizeAttachmentFilename } from "@/lib/security/sanitize";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [row] = await db
      .select({
        fileName: downloadFile.fileName,
        storageKey: mediaAsset.storageKey,
      })
      .from(downloadFile)
      .innerJoin(mediaAsset, eq(downloadFile.assetId, mediaAsset.assetId))
      .where(
        and(
          eq(downloadFile.id, 1),
          eq(mediaAsset.kind, "PDF"),
          eq(mediaAsset.state, "Ready")
        )
      )
      .limit(1);

    if (!row) {
      return jsonError(404, "COMPANY_PROFILE_NOT_FOUND", "Dokumen profil organisasi belum tersedia.");
    }

    const bytes = await readPrivateStorageBytes(row.storageKey);
    if (!bytes) {
      return jsonError(404, "COMPANY_PROFILE_NOT_FOUND", "Berkas PDF tidak ditemukan.");
    }

    const safeName = sanitizeAttachmentFilename(row.fileName);

    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        ...NO_STORE_HEADERS,
        "Content-Type": "application/pdf",
        "Content-Length": String(bytes.length),
        "Content-Disposition": `attachment; filename="${safeName}"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal mengunduh profil organisasi.");
  }
}
