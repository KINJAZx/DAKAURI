import { notFound, redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { album, division, mediaAsset, period, program } from "@/db/schema";
import { CmsModuleClient } from "@/components/admin/CmsModuleClient";
import { resolveAdminSession } from "@/lib/auth/session";
import { isCmsType, listCmsItems } from "@/lib/services/cmsService";

export const dynamic = "force-dynamic";

export default async function AdminCmsContentPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const session = await resolveAdminSession({ touch: false });
  if (!session) redirect("/admin/login");

  const { type } = await params;
  if (!isCmsType(type)) notFound();

  const [listData, periods, divisions, programs, albums, readyImages, readyPdfs] =
    await Promise.all([
      listCmsItems(type),
      db
        .select({
          periodId: period.periodId,
          startYear: period.startYear,
          endYear: period.endYear,
          isActive: period.isActive,
        })
        .from(period)
        .orderBy(desc(period.startYear)),
      db
        .select({ divisionId: division.divisionId, name: division.name })
        .from(division)
        .orderBy(asc(division.displayOrder)),
      db
        .select({ contentId: program.contentId, title: program.title })
        .from(program)
        .orderBy(desc(program.year)),
      db
        .select({ albumId: album.albumId, activityName: album.activityName })
        .from(album)
        .orderBy(desc(album.activityDate)),
      db
        .select({
          assetId: mediaAsset.assetId,
          width: mediaAsset.width,
          height: mediaAsset.height,
          publicationConsent: mediaAsset.publicationConsent,
        })
        .from(mediaAsset)
        .where(eq(mediaAsset.kind, "Image"))
        .orderBy(desc(mediaAsset.assetId)),
      db
        .select({ assetId: mediaAsset.assetId, sizeBytes: mediaAsset.sizeBytes })
        .from(mediaAsset)
        .where(eq(mediaAsset.kind, "PDF"))
        .orderBy(desc(mediaAsset.assetId)),
    ]);

  // Serialize Date fields cleanly for Client Component hydration
  const serialized = JSON.parse(JSON.stringify(listData.items)) as Record<string, unknown>[];

  return (
    <CmsModuleClient
      type={type}
      initialItems={serialized}
      refs={{
        periods,
        divisions,
        programs,
        albums,
        images: readyImages,
        pdfs: readyPdfs,
      }}
      csrfToken={session.csrfToken}
    />
  );
}
