import { NextRequest } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { mediaAsset } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth/session";
import { jsonOk } from "@/lib/http/responses";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const guard = await requireAdminApi(req, { requireCsrf: false });
  if (!guard.ok) return guard.response;

  const rows = await db
    .select({
      assetId: mediaAsset.assetId,
      kind: mediaAsset.kind,
      sizeBytes: mediaAsset.sizeBytes,
      width: mediaAsset.width,
      height: mediaAsset.height,
      state: mediaAsset.state,
      publicationConsent: mediaAsset.publicationConsent,
      consentRef: mediaAsset.consentRef,
      createdAt: mediaAsset.createdAt,
      revokedAt: mediaAsset.revokedAt,
    })
    .from(mediaAsset)
    .orderBy(desc(mediaAsset.createdAt), desc(mediaAsset.assetId))
    .limit(100);

  return jsonOk({ items: rows });
}
