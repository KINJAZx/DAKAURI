import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { mediaAsset } from "@/db/schema";
import { MediaManagerClient } from "@/components/admin/MediaManagerClient";
import { resolveAdminSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const session = await resolveAdminSession({ touch: false });
  if (!session) redirect("/admin/login");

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

  return (
    <MediaManagerClient
      initialItems={rows.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
        revokedAt: r.revokedAt?.toISOString() ?? null,
      }))}
      csrfToken={session.csrfToken}
    />
  );
}
