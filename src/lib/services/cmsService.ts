import { and, asc, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { getPgErrorCode, PG_UNIQUE_VIOLATION } from "@/db/errors";
import {
  agenda,
  album,
  division,
  downloadFile,
  impactMetric,
  mediaAsset,
  news,
  officer,
  period,
  photo,
  profile,
  program,
  progressNote,
  recruitment,
  siteSettings,
  teamPhoto,
} from "@/db/schema";
import { recordCmsAudit } from "@/lib/auth/session";
import { advisoryLockKey } from "@/lib/security/crypto";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import {
  agendaWriteSchema,
  albumWriteSchema,
  divisionWriteSchema,
  downloadFileWriteSchema,
  impactMetricWriteSchema,
  newsWriteSchema,
  officerWriteSchema,
  periodWriteSchema,
  photoWriteSchema,
  profileWriteSchema,
  programWriteSchema,
  progressNoteWriteSchema,
  recruitmentWriteSchema,
  siteSettingsWriteSchema,
  teamPhotoWriteSchema,
} from "@/lib/validation/schemas";

export const CMS_TYPES = [
  "profile",
  "periods",
  "divisions",
  "officers",
  "team-photos",
  "programs",
  "progress-notes",
  "impact-metrics",
  "albums",
  "photos",
  "news",
  "agendas",
  "recruitment",
  "download-file",
  "site-settings",
] as const;

export type CmsType = (typeof CMS_TYPES)[number];

export const SINGLETON_CMS_TYPES = new Set<CmsType>([
  "profile",
  "recruitment",
  "download-file",
  "site-settings",
]);

export const EDITORIAL_CMS_TYPES = new Set<CmsType>(["programs", "albums", "news", "agendas"]);

export function isCmsType(v: string): v is CmsType {
  return (CMS_TYPES as readonly string[]).includes(v);
}

export class CmsError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

function todayJakartaYmd(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

async function assertPermittedImage(tx: Tx, assetId: number | null | undefined): Promise<boolean> {
  if (!assetId) return false;
  const [asset] = await tx
    .select()
    .from(mediaAsset)
    .where(
      and(
        eq(mediaAsset.assetId, assetId),
        eq(mediaAsset.kind, "Image"),
        eq(mediaAsset.state, "Ready"),
        eq(mediaAsset.publicationConsent, true)
      )
    )
    .limit(1);
  return Boolean(asset);
}

async function assertImageExists(tx: Tx, assetId: number) {
  const [asset] = await tx
    .select()
    .from(mediaAsset)
    .where(and(eq(mediaAsset.assetId, assetId), eq(mediaAsset.kind, "Image")))
    .limit(1);
  if (!asset || asset.state === "Pending") {
    throw new CmsError(400, "VALIDATION_ERROR", "Aset gambar tidak ditemukan atau belum siap.", {
      assetId: "Aset gambar tidak valid.",
    });
  }
  if (asset.state === "Revoked") {
    throw new CmsError(
      409,
      "MEDIA_REVOKED",
      "Aset media telah dicabut izinnya dan tidak dapat dipakai lagi."
    );
  }
  return asset;
}

export async function validateProgramForPublication(
  tx: Tx,
  prog: typeof program.$inferSelect,
  conflictMode = false
): Promise<void> {
  if (!prog.isFeatured) return;

  const errStatus = conflictMode ? 409 : 400;
  const fields: Record<string, string> = {};

  if (!prog.problemStatement?.trim()) {
    fields.problemStatement = "Latar belakang masalah wajib diisi untuk program unggulan.";
  }
  if (!prog.activities?.trim()) {
    fields.activities = "Ringkasan kegiatan wajib diisi untuk program unggulan.";
  }

  const metrics = await tx
    .select()
    .from(impactMetric)
    .where(eq(impactMetric.programId, prog.contentId));

  const validMetrics = metrics.filter(
    (m) =>
      m.metricName.trim().length > 0 &&
      m.unit.trim().length > 0 &&
      m.dataSource.trim().length > 0
  );

  if (validMetrics.length < 3) {
    throw new CmsError(
      errStatus,
      "INSUFFICIENT_METRICS",
      "Program unggulan wajib memiliki minimal 3 metrik dampak lengkap dengan sumber data.",
      { impactMetrics: "Minimal 3 metrik dampak bersumber data diperlukan." }
    );
  }

  let hasImage = false;
  if (prog.coverImageId && prog.coverAlt?.trim()) {
    hasImage = await assertPermittedImage(tx, prog.coverImageId);
  }
  if (!hasImage) {
    const linkedPhoto = await tx
      .select({ photoId: photo.photoId })
      .from(photo)
      .innerJoin(album, eq(photo.albumId, album.albumId))
      .innerJoin(mediaAsset, eq(photo.assetId, mediaAsset.assetId))
      .where(
        and(
          eq(album.programId, prog.contentId),
          eq(album.publishStatus, "Published"),
          eq(photo.publicationConsent, true),
          sql`length(trim(${photo.altText})) > 0`,
          eq(mediaAsset.state, "Ready"),
          eq(mediaAsset.publicationConsent, true)
        )
      )
      .limit(1);
    hasImage = linkedPhoto.length > 0;
  }

  if (!hasImage) {
    fields.coverImageId =
      "Program unggulan memerlukan gambar sampul berizin (dengan teks alternatif) atau minimal satu foto berizin di album terbit terkait.";
  }

  if (Object.keys(fields).length > 0) {
    throw new CmsError(
      errStatus,
      "VALIDATION_ERROR",
      "Program unggulan belum memenuhi syarat publikasi.",
      fields
    );
  }
}

export async function validateAlbumForPublication(
  tx: Tx,
  albumId: number,
  conflictMode = false
): Promise<void> {
  const eligible = await tx
    .select({ photoId: photo.photoId })
    .from(photo)
    .innerJoin(mediaAsset, eq(photo.assetId, mediaAsset.assetId))
    .where(
      and(
        eq(photo.albumId, albumId),
        eq(photo.publicationConsent, true),
        sql`length(trim(${photo.altText})) > 0`,
        eq(mediaAsset.kind, "Image"),
        eq(mediaAsset.state, "Ready"),
        eq(mediaAsset.publicationConsent, true)
      )
    )
    .limit(1);

  if (eligible.length === 0) {
    throw new CmsError(
      conflictMode ? 409 : 400,
      "ALBUM_REQUIRES_APPROVED_PHOTO",
      "Album yang diterbitkan harus memiliki minimal satu foto dengan izin publikasi dan teks alternatif."
    );
  }
}

export async function validateNewsForPublication(
  tx: Tx,
  story: typeof news.$inferSelect,
  conflictMode = false
): Promise<void> {
  const errStatus = conflictMode ? 409 : 400;
  const fields: Record<string, string> = {};

  if (!story.featuredImageId) {
    fields.featuredImageId = "Gambar utama berizin wajib dipilih sebelum menerbitkan berita.";
  } else {
    const ok = await assertPermittedImage(tx, story.featuredImageId);
    if (!ok) {
      fields.featuredImageId = "Gambar utama belum memiliki izin publikasi atau telah dicabut.";
    }
  }
  if (!story.featuredAlt?.trim()) {
    fields.featuredAlt = "Teks alternatif gambar utama wajib diisi sebelum menerbitkan berita.";
  }

  const today = todayJakartaYmd();
  if (story.publishDate > today) {
    fields.publishDate = "Tanggal terbit berita tidak boleh di masa mendatang.";
  }

  if (Object.keys(fields).length > 0) {
    throw new CmsError(
      errStatus,
      "VALIDATION_ERROR",
      "Berita belum memenuhi syarat publikasi.",
      fields
    );
  }
}

function mapPgError(err: unknown, operation: "write" | "delete"): never {
  const code = getPgErrorCode(err);
  if (code === PG_UNIQUE_VIOLATION) {
    throw new CmsError(
      409,
      "CONFLICT",
      "Data duplikat terdeteksi (mis. slug, nama, atau pasangan unik sudah dipakai)."
    );
  }
  // 23503 foreign key, 23001 restrict (reported by newer PostgreSQL versions on delete)
  if (code === "23503" || code === "23001") {
    if (operation === "delete") {
      throw new CmsError(
        409,
        "DEPENDENCY_CONFLICT",
        "Data tidak dapat dihapus karena masih digunakan oleh data lain."
      );
    }
    throw new CmsError(
      400,
      "VALIDATION_ERROR",
      "Data terkait yang dipilih (mis. divisi, periode, program, atau album) tidak ditemukan. Muat ulang halaman."
    );
  }
  // 23514 check constraint, 22xxx invalid or out-of-range value
  if (code === "23514" || code?.startsWith("22")) {
    throw new CmsError(400, "VALIDATION_ERROR", "Data melanggar batasan validasi basis data.");
  }
  throw err;
}

export async function listCmsItems(type: CmsType) {
  switch (type) {
    case "profile":
      return { items: await db.select().from(profile).where(eq(profile.id, 1)) };
    case "periods":
      return {
        items: await db
          .select()
          .from(period)
          .orderBy(desc(period.startYear), desc(period.periodId)),
      };
    case "divisions":
      return {
        items: await db
          .select()
          .from(division)
          .orderBy(asc(division.displayOrder), asc(division.divisionId)),
      };
    case "officers":
      return {
        items: await db
          .select()
          .from(officer)
          .orderBy(desc(officer.periodId), asc(officer.officerId)),
      };
    case "team-photos":
      return {
        items: await db
          .select()
          .from(teamPhoto)
          .orderBy(desc(teamPhoto.periodId), asc(teamPhoto.divisionId), asc(teamPhoto.teamPhotoId)),
      };
    case "programs":
      return {
        items: await db
          .select()
          .from(program)
          .orderBy(desc(program.year), desc(program.contentId)),
      };
    case "progress-notes":
      return {
        items: await db
          .select()
          .from(progressNote)
          .orderBy(desc(progressNote.date), desc(progressNote.noteId)),
      };
    case "impact-metrics":
      return {
        items: await db
          .select()
          .from(impactMetric)
          .orderBy(desc(impactMetric.programId), asc(impactMetric.metricId)),
      };
    case "albums":
      return {
        items: await db
          .select()
          .from(album)
          .orderBy(desc(album.activityDate), desc(album.albumId)),
      };
    case "photos":
      return {
        items: await db
          .select()
          .from(photo)
          .orderBy(desc(photo.albumId), asc(photo.photoId)),
      };
    case "news":
      return {
        items: await db
          .select()
          .from(news)
          .orderBy(desc(news.publishDate), desc(news.contentId)),
      };
    case "agendas":
      return {
        items: await db
          .select()
          .from(agenda)
          .orderBy(desc(agenda.eventDateTime), desc(agenda.contentId)),
      };
    case "recruitment":
      return { items: await db.select().from(recruitment).where(eq(recruitment.id, 1)) };
    case "download-file":
      return { items: await db.select().from(downloadFile).where(eq(downloadFile.id, 1)) };
    case "site-settings":
      return { items: await db.select().from(siteSettings).where(eq(siteSettings.id, 1)) };
  }
}

export async function getCmsItemById(type: CmsType, id: number) {
  switch (type) {
    case "profile": {
      if (id !== 1) return null;
      const [r] = await db.select().from(profile).where(eq(profile.id, 1)).limit(1);
      return r ?? null;
    }
    case "periods": {
      const [r] = await db.select().from(period).where(eq(period.periodId, id)).limit(1);
      return r ?? null;
    }
    case "divisions": {
      const [r] = await db.select().from(division).where(eq(division.divisionId, id)).limit(1);
      return r ?? null;
    }
    case "officers": {
      const [r] = await db.select().from(officer).where(eq(officer.officerId, id)).limit(1);
      return r ?? null;
    }
    case "team-photos": {
      const [r] = await db.select().from(teamPhoto).where(eq(teamPhoto.teamPhotoId, id)).limit(1);
      return r ?? null;
    }
    case "programs": {
      const [r] = await db.select().from(program).where(eq(program.contentId, id)).limit(1);
      return r ?? null;
    }
    case "progress-notes": {
      const [r] = await db.select().from(progressNote).where(eq(progressNote.noteId, id)).limit(1);
      return r ?? null;
    }
    case "impact-metrics": {
      const [r] = await db.select().from(impactMetric).where(eq(impactMetric.metricId, id)).limit(1);
      return r ?? null;
    }
    case "albums": {
      const [r] = await db.select().from(album).where(eq(album.albumId, id)).limit(1);
      return r ?? null;
    }
    case "photos": {
      const [r] = await db.select().from(photo).where(eq(photo.photoId, id)).limit(1);
      return r ?? null;
    }
    case "news": {
      const [r] = await db.select().from(news).where(eq(news.contentId, id)).limit(1);
      return r ?? null;
    }
    case "agendas": {
      const [r] = await db.select().from(agenda).where(eq(agenda.contentId, id)).limit(1);
      return r ?? null;
    }
    case "recruitment": {
      if (id !== 1) return null;
      const [r] = await db.select().from(recruitment).where(eq(recruitment.id, 1)).limit(1);
      return r ?? null;
    }
    case "download-file": {
      if (id !== 1) return null;
      const [r] = await db.select().from(downloadFile).where(eq(downloadFile.id, 1)).limit(1);
      return r ?? null;
    }
    case "site-settings": {
      if (id !== 1) return null;
      const [r] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
      return r ?? null;
    }
  }
}

export async function createCmsItem(type: CmsType, rawBody: unknown, adminId: number) {
  if (SINGLETON_CMS_TYPES.has(type)) {
    throw new CmsError(
      405,
      "METHOD_NOT_ALLOWED",
      `Gunakan PUT /api/v1/admin/content/${type}/1 untuk membuat atau memperbarui data tunggal.`
    );
  }

  try {
    return await db.transaction(async (tx) => {
      const now = new Date();
      switch (type) {
        case "periods": {
          const parsed = periodWriteSchema.parse(rawBody);
          const [created] = await tx
            .insert(period)
            .values({
              startYear: parsed.startYear,
              endYear: parsed.endYear,
              isActive: false,
              version: 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .returning();
          await recordCmsAudit(tx, {
            adminId,
            action: "create",
            entityType: "periods",
            entityId: created.periodId,
          });
          return created;
        }
        case "divisions": {
          const parsed = divisionWriteSchema.parse(rawBody);
          const [created] = await tx
            .insert(division)
            .values({
              name: parsed.name,
              description: parsed.description,
              displayOrder: parsed.displayOrder,
              version: 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .returning();
          await recordCmsAudit(tx, {
            adminId,
            action: "create",
            entityType: "divisions",
            entityId: created.divisionId,
          });
          return created;
        }
        case "officers": {
          const parsed = officerWriteSchema.parse(rawBody);
          if (parsed.photoId) await assertImageExists(tx, parsed.photoId);
          const [created] = await tx
            .insert(officer)
            .values({
              periodId: parsed.periodId,
              divisionId: parsed.divisionId,
              name: parsed.name,
              position: parsed.position,
              photoId: parsed.photoId,
              photoAlt: parsed.photoAlt,
              photoConsent: parsed.photoConsent,
              version: 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .returning();
          await recordCmsAudit(tx, {
            adminId,
            action: "create",
            entityType: "officers",
            entityId: created.officerId,
          });
          return created;
        }
        case "team-photos": {
          const parsed = teamPhotoWriteSchema.parse(rawBody);
          await assertImageExists(tx, parsed.photoId);
          const [created] = await tx
            .insert(teamPhoto)
            .values({ ...parsed, version: 1, updatedAt: now, updatedByAdminId: adminId })
            .returning();
          await recordCmsAudit(tx, {
            adminId,
            action: "create",
            entityType: "team-photos",
            entityId: created.teamPhotoId,
          });
          return created;
        }
        case "programs": {
          const parsed = programWriteSchema.parse(rawBody);
          if (parsed.coverImageId) await assertImageExists(tx, parsed.coverImageId);
          const [created] = await tx
            .insert(program)
            .values({
              title: parsed.title,
              slug: parsed.slug,
              publishStatus: "Draft",
              divisionId: parsed.divisionId,
              year: parsed.year,
              location: parsed.location,
              startDate: parsed.startDate,
              endDate: parsed.endDate,
              status: parsed.status,
              isFeatured: parsed.isFeatured,
              coverImageId: parsed.coverImageId,
              coverAlt: parsed.coverAlt,
              description: parsed.description,
              problemStatement: parsed.problemStatement,
              activities: parsed.activities,
              version: 1,
              createdAt: now,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .returning();
          await recordCmsAudit(tx, {
            adminId,
            action: "create",
            entityType: "programs",
            entityId: created.contentId,
          });
          return created;
        }
        case "progress-notes": {
          const parsed = progressNoteWriteSchema.parse(rawBody);
          const [parent] = await tx
            .select()
            .from(program)
            .where(eq(program.contentId, parsed.programId))
            .for("update");
          if (!parent) {
            throw new CmsError(404, "PROGRAM_NOT_FOUND", "Program induk tidak ditemukan.");
          }
          const [created] = await tx
            .insert(progressNote)
            .values({
              programId: parsed.programId,
              date: parsed.date,
              body: parsed.body,
              version: 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .returning();
          await tx
            .update(program)
            .set({ version: sql`${program.version} + 1`, updatedAt: now, updatedByAdminId: adminId })
            .where(eq(program.contentId, parent.contentId));
          await recordCmsAudit(tx, {
            adminId,
            action: "create",
            entityType: "progress-notes",
            entityId: created.noteId,
          });
          return created;
        }
        case "impact-metrics": {
          const parsed = impactMetricWriteSchema.parse(rawBody);
          const [parent] = await tx
            .select()
            .from(program)
            .where(eq(program.contentId, parsed.programId))
            .for("update");
          if (!parent) {
            throw new CmsError(404, "PROGRAM_NOT_FOUND", "Program induk tidak ditemukan.");
          }
          const [created] = await tx
            .insert(impactMetric)
            .values({
              programId: parsed.programId,
              metricName: parsed.metricName,
              value: parsed.value,
              unit: parsed.unit,
              year: parsed.year,
              dataSource: parsed.dataSource,
              version: 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .returning();
          await tx
            .update(program)
            .set({ version: sql`${program.version} + 1`, updatedAt: now, updatedByAdminId: adminId })
            .where(eq(program.contentId, parent.contentId));
          await recordCmsAudit(tx, {
            adminId,
            action: "create",
            entityType: "impact-metrics",
            entityId: created.metricId,
          });
          return created;
        }
        case "albums": {
          const parsed = albumWriteSchema.parse(rawBody);
          const [created] = await tx
            .insert(album)
            .values({
              programId: parsed.programId,
              activityName: parsed.activityName,
              activityDate: parsed.activityDate,
              publishStatus: "Draft",
              version: 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .returning();
          await recordCmsAudit(tx, {
            adminId,
            action: "create",
            entityType: "albums",
            entityId: created.albumId,
          });
          return created;
        }
        case "photos": {
          const parsed = photoWriteSchema.parse(rawBody);
          const [parent] = await tx
            .select()
            .from(album)
            .where(eq(album.albumId, parsed.albumId))
            .for("update");
          if (!parent) {
            throw new CmsError(404, "ALBUM_NOT_FOUND", "Album induk tidak ditemukan.");
          }
          await assertImageExists(tx, parsed.assetId);
          const [created] = await tx
            .insert(photo)
            .values({
              albumId: parsed.albumId,
              assetId: parsed.assetId,
              caption: parsed.caption,
              altText: parsed.altText,
              publicationConsent: parsed.publicationConsent,
              version: 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .returning();
          await tx
            .update(album)
            .set({ version: sql`${album.version} + 1`, updatedAt: now, updatedByAdminId: adminId })
            .where(eq(album.albumId, parent.albumId));
          await recordCmsAudit(tx, {
            adminId,
            action: "create",
            entityType: "photos",
            entityId: created.photoId,
          });
          return created;
        }
        case "news": {
          const parsed = newsWriteSchema.parse(rawBody);
          if (parsed.featuredImageId) await assertImageExists(tx, parsed.featuredImageId);
          const [created] = await tx
            .insert(news)
            .values({
              title: parsed.title,
              slug: parsed.slug,
              publishStatus: "Draft",
              category: parsed.category,
              author: parsed.author,
              featuredImageId: parsed.featuredImageId,
              featuredAlt: parsed.featuredAlt,
              body: sanitizeRichHtml(parsed.body),
              publishDate: parsed.publishDate,
              version: 1,
              createdAt: now,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .returning();
          await recordCmsAudit(tx, {
            adminId,
            action: "create",
            entityType: "news",
            entityId: created.contentId,
          });
          return created;
        }
        case "agendas": {
          const parsed = agendaWriteSchema.parse(rawBody);
          const [created] = await tx
            .insert(agenda)
            .values({
              title: parsed.title,
              slug: parsed.slug,
              publishStatus: "Draft",
              divisionId: parsed.divisionId,
              eventDateTime: new Date(parsed.eventDateTime),
              location: parsed.location,
              link: parsed.link,
              version: 1,
              createdAt: now,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .returning();
          await recordCmsAudit(tx, {
            adminId,
            action: "create",
            entityType: "agendas",
            entityId: created.contentId,
          });
          return created;
        }
      }
    });
  } catch (err) {
    if (err instanceof CmsError) throw err;
    mapPgError(err, "write");
  }
}

export async function updateCmsItem(type: CmsType, id: number, rawBody: unknown, adminId: number) {
  if (SINGLETON_CMS_TYPES.has(type) && id !== 1) {
    throw new CmsError(404, "NOT_FOUND", "Data tunggal hanya tersedia pada ID 1.");
  }

  try {
    return await db.transaction(async (tx) => {
      const now = new Date();
      switch (type) {
        case "profile": {
          const parsed = profileWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(profile).where(eq(profile.id, 1)).for("update");
          if (!existing) {
            if (parsed.version !== 0) {
              throw new CmsError(409, "STALE_VERSION", "Kirim version 0 untuk membuat profil pertama kali.");
            }
            const [created] = await tx
              .insert(profile)
              .values({
                id: 1,
                organizationName: parsed.organizationName,
                slogan: parsed.slogan,
                history: parsed.history,
                vision: parsed.vision,
                mission: parsed.mission,
                values: parsed.values,
                version: 1,
                updatedAt: now,
                updatedByAdminId: adminId,
              })
              .returning();
            await recordCmsAudit(tx, { adminId, action: "create", entityType: "profile", entityId: 1 });
            return created;
          }
          if (existing.version !== parsed.version) {
            throw new CmsError(409, "STALE_VERSION", "Data telah diperbarui pihak lain. Muat ulang sebelum menyimpan.");
          }
          const [updated] = await tx
            .update(profile)
            .set({
              organizationName: parsed.organizationName,
              slogan: parsed.slogan,
              history: parsed.history,
              vision: parsed.vision,
              mission: parsed.mission,
              values: parsed.values,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(profile.id, 1))
            .returning();
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "profile", entityId: 1 });
          return updated;
        }
        case "recruitment": {
          const parsed = recruitmentWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(recruitment).where(eq(recruitment.id, 1)).for("update");
          if (!existing) {
            if (parsed.version !== 0) {
              throw new CmsError(409, "STALE_VERSION", "Kirim version 0 untuk membuat pengaturan rekrutmen awal.");
            }
            const [created] = await tx
              .insert(recruitment)
              .values({
                id: 1,
                status: parsed.status,
                period: parsed.period,
                requirements: parsed.requirements,
                selectionFlow: parsed.selectionFlow,
                formUrl: parsed.formUrl,
                version: 1,
                updatedAt: now,
                updatedByAdminId: adminId,
              })
              .returning();
            await recordCmsAudit(tx, { adminId, action: "create", entityType: "recruitment", entityId: 1 });
            return created;
          }
          if (existing.version !== parsed.version) {
            throw new CmsError(409, "STALE_VERSION", "Data rekrutmen sudah berubah. Muat ulang terlebih dahulu.");
          }
          const [updated] = await tx
            .update(recruitment)
            .set({
              status: parsed.status,
              period: parsed.period,
              requirements: parsed.requirements,
              selectionFlow: parsed.selectionFlow,
              formUrl: parsed.formUrl,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(recruitment.id, 1))
            .returning();
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "recruitment", entityId: 1 });
          return updated;
        }
        case "download-file": {
          const parsed = downloadFileWriteSchema.parse(rawBody);
          const [asset] = await tx
            .select()
            .from(mediaAsset)
            .where(and(eq(mediaAsset.assetId, parsed.assetId), eq(mediaAsset.kind, "PDF"), eq(mediaAsset.state, "Ready")))
            .limit(1);
          if (!asset) {
            throw new CmsError(400, "VALIDATION_ERROR", "Aset PDF tidak ditemukan atau tidak valid.");
          }
          const [existing] = await tx.select().from(downloadFile).where(eq(downloadFile.id, 1)).for("update");
          if (!existing) {
            if (parsed.version !== 0) {
              throw new CmsError(409, "STALE_VERSION", "Kirim version 0 untuk menetapkan PDF pertama kali.");
            }
            const [created] = await tx
              .insert(downloadFile)
              .values({
                id: 1,
                assetId: asset.assetId,
                fileName: parsed.fileName,
                sizeBytes: asset.sizeBytes,
                version: 1,
                updatedAt: now,
                updatedByAdminId: adminId,
              })
              .returning();
            await recordCmsAudit(tx, { adminId, action: "create", entityType: "download-file", entityId: 1 });
            return created;
          }
          if (existing.version !== parsed.version) {
            throw new CmsError(409, "STALE_VERSION", "Data berkas PDF telah berubah. Muat ulang terlebih dahulu.");
          }
          const [updated] = await tx
            .update(downloadFile)
            .set({
              assetId: asset.assetId,
              fileName: parsed.fileName,
              sizeBytes: asset.sizeBytes,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(downloadFile.id, 1))
            .returning();
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "download-file", entityId: 1 });
          return updated;
        }
        case "site-settings": {
          const parsed = siteSettingsWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(siteSettings).where(eq(siteSettings.id, 1)).for("update");
          if (!existing) {
            if (parsed.version !== 0) {
              throw new CmsError(409, "STALE_VERSION", "Kirim version 0 untuk membuat pengaturan situs awal.");
            }
            const [created] = await tx
              .insert(siteSettings)
              .values({
                id: 1,
                whatsappNumber: parsed.whatsappNumber,
                messageTemplate: parsed.messageTemplate,
                officialEmail: parsed.officialEmail,
                socialMediaLinks: parsed.socialMediaLinks,
                secretariatAddress: parsed.secretariatAddress,
                version: 1,
                updatedAt: now,
                updatedByAdminId: adminId,
              })
              .returning();
            await recordCmsAudit(tx, { adminId, action: "create", entityType: "site-settings", entityId: 1 });
            return created;
          }
          if (existing.version !== parsed.version) {
            throw new CmsError(409, "STALE_VERSION", "Pengaturan situs sudah diubah pihak lain. Muat ulang.");
          }
          const [updated] = await tx
            .update(siteSettings)
            .set({
              whatsappNumber: parsed.whatsappNumber,
              messageTemplate: parsed.messageTemplate,
              officialEmail: parsed.officialEmail,
              socialMediaLinks: parsed.socialMediaLinks,
              secretariatAddress: parsed.secretariatAddress,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(siteSettings.id, 1))
            .returning();
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "site-settings", entityId: 1 });
          return updated;
        }
        case "periods": {
          const parsed = periodWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(period).where(eq(period.periodId, id)).for("update");
          if (!existing) throw new CmsError(404, "PERIOD_NOT_FOUND", "Periode tidak ditemukan.");
          if (parsed.version !== existing.version) {
            throw new CmsError(409, "STALE_VERSION", "Data periode telah berubah. Muat ulang.");
          }
          const [updated] = await tx
            .update(period)
            .set({
              startYear: parsed.startYear,
              endYear: parsed.endYear,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(period.periodId, id))
            .returning();
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "periods", entityId: id });
          return updated;
        }
        case "divisions": {
          const parsed = divisionWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(division).where(eq(division.divisionId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Divisi tidak ditemukan.");
          if (parsed.version !== existing.version) {
            throw new CmsError(409, "STALE_VERSION", "Data divisi telah berubah. Muat ulang.");
          }
          const [updated] = await tx
            .update(division)
            .set({
              name: parsed.name,
              description: parsed.description,
              displayOrder: parsed.displayOrder,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(division.divisionId, id))
            .returning();
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "divisions", entityId: id });
          return updated;
        }
        case "officers": {
          const parsed = officerWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(officer).where(eq(officer.officerId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Data pengurus tidak ditemukan.");
          if (parsed.version !== existing.version) {
            throw new CmsError(409, "STALE_VERSION", "Data pengurus telah berubah. Muat ulang.");
          }
          if (parsed.photoId) await assertImageExists(tx, parsed.photoId);
          const [updated] = await tx
            .update(officer)
            .set({
              periodId: parsed.periodId,
              divisionId: parsed.divisionId,
              name: parsed.name,
              position: parsed.position,
              photoId: parsed.photoId,
              photoAlt: parsed.photoAlt,
              photoConsent: parsed.photoConsent,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(officer.officerId, id))
            .returning();
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "officers", entityId: id });
          return updated;
        }
        case "team-photos": {
          const { version, ...values } = teamPhotoWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(teamPhoto).where(eq(teamPhoto.teamPhotoId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Foto tim tidak ditemukan.");
          if (version !== existing.version) {
            throw new CmsError(409, "STALE_VERSION", "Data foto tim telah berubah. Muat ulang.");
          }
          await assertImageExists(tx, values.photoId);
          const [updated] = await tx
            .update(teamPhoto)
            .set({ ...values, version: existing.version + 1, updatedAt: now, updatedByAdminId: adminId })
            .where(eq(teamPhoto.teamPhotoId, id))
            .returning();
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "team-photos", entityId: id });
          return updated;
        }
        case "programs": {
          const parsed = programWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(program).where(eq(program.contentId, id)).for("update");
          if (!existing) throw new CmsError(404, "PROGRAM_NOT_FOUND", "Program tidak ditemukan.");
          if (parsed.version !== existing.version) {
            throw new CmsError(409, "STALE_VERSION", "Data program telah berubah. Muat ulang.");
          }
          if (parsed.coverImageId) await assertImageExists(tx, parsed.coverImageId);
          const [updated] = await tx
            .update(program)
            .set({
              title: parsed.title,
              slug: parsed.slug,
              divisionId: parsed.divisionId,
              year: parsed.year,
              location: parsed.location,
              startDate: parsed.startDate,
              endDate: parsed.endDate,
              status: parsed.status,
              isFeatured: parsed.isFeatured,
              coverImageId: parsed.coverImageId,
              coverAlt: parsed.coverAlt,
              description: parsed.description,
              problemStatement: parsed.problemStatement,
              activities: parsed.activities,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(program.contentId, id))
            .returning();
          if (updated.publishStatus === "Published") {
            await validateProgramForPublication(tx, updated, true);
          }
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "programs", entityId: id });
          return updated;
        }
        case "progress-notes": {
          const parsed = progressNoteWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(progressNote).where(eq(progressNote.noteId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Catatan progres tidak ditemukan.");
          if (parsed.version !== existing.version) {
            throw new CmsError(409, "STALE_VERSION", "Catatan progres telah berubah. Muat ulang.");
          }
          const parentIds = Array.from(new Set([existing.programId, parsed.programId])).sort((a, b) => a - b);
          for (const pid of parentIds) {
            await tx.select().from(program).where(eq(program.contentId, pid)).for("update");
          }
          const [updated] = await tx
            .update(progressNote)
            .set({
              programId: parsed.programId,
              date: parsed.date,
              body: parsed.body,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(progressNote.noteId, id))
            .returning();
          for (const pid of parentIds) {
            await tx
              .update(program)
              .set({ version: sql`${program.version} + 1`, updatedAt: now, updatedByAdminId: adminId })
              .where(eq(program.contentId, pid));
          }
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "progress-notes", entityId: id });
          return updated;
        }
        case "impact-metrics": {
          const parsed = impactMetricWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(impactMetric).where(eq(impactMetric.metricId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Metrik dampak tidak ditemukan.");
          if (parsed.version !== existing.version) {
            throw new CmsError(409, "STALE_VERSION", "Metrik dampak telah berubah. Muat ulang.");
          }
          const parentIds = Array.from(new Set([existing.programId, parsed.programId])).sort((a, b) => a - b);
          const lockedParents = [];
          for (const pid of parentIds) {
            const [p] = await tx.select().from(program).where(eq(program.contentId, pid)).for("update");
            if (p) lockedParents.push(p);
          }
          const [updated] = await tx
            .update(impactMetric)
            .set({
              programId: parsed.programId,
              metricName: parsed.metricName,
              value: parsed.value,
              unit: parsed.unit,
              year: parsed.year,
              dataSource: parsed.dataSource,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(impactMetric.metricId, id))
            .returning();
          for (const p of lockedParents) {
            if (p.publishStatus === "Published") {
              await validateProgramForPublication(tx, p, true);
            }
            await tx
              .update(program)
              .set({ version: sql`${program.version} + 1`, updatedAt: now, updatedByAdminId: adminId })
              .where(eq(program.contentId, p.contentId));
          }
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "impact-metrics", entityId: id });
          return updated;
        }
        case "albums": {
          const parsed = albumWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(album).where(eq(album.albumId, id)).for("update");
          if (!existing) throw new CmsError(404, "ALBUM_NOT_FOUND", "Album tidak ditemukan.");
          if (parsed.version !== existing.version) {
            throw new CmsError(409, "STALE_VERSION", "Data album telah berubah. Muat ulang.");
          }
          const [updated] = await tx
            .update(album)
            .set({
              programId: parsed.programId,
              activityName: parsed.activityName,
              activityDate: parsed.activityDate,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(album.albumId, id))
            .returning();
          if (existing.programId && existing.programId !== parsed.programId) {
            const [oldProg] = await tx
              .select()
              .from(program)
              .where(eq(program.contentId, existing.programId))
              .for("update");
            if (oldProg && oldProg.publishStatus === "Published") {
              await validateProgramForPublication(tx, oldProg, true);
            }
          }
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "albums", entityId: id });
          return updated;
        }
        case "photos": {
          const parsed = photoWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(photo).where(eq(photo.photoId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Foto tidak ditemukan.");
          if (parsed.version !== existing.version) {
            throw new CmsError(409, "STALE_VERSION", "Data foto telah berubah. Muat ulang.");
          }
          await assertImageExists(tx, parsed.assetId);
          const albumIds = Array.from(new Set([existing.albumId, parsed.albumId])).sort((a, b) => a - b);
          const lockedAlbums = [];
          for (const aid of albumIds) {
            const [a] = await tx.select().from(album).where(eq(album.albumId, aid)).for("update");
            if (a) lockedAlbums.push(a);
          }
          const [updated] = await tx
            .update(photo)
            .set({
              albumId: parsed.albumId,
              assetId: parsed.assetId,
              caption: parsed.caption,
              altText: parsed.altText,
              publicationConsent: parsed.publicationConsent,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(photo.photoId, id))
            .returning();
          for (const alb of lockedAlbums) {
            if (alb.publishStatus === "Published") {
              await validateAlbumForPublication(tx, alb.albumId, true);
            }
            await tx
              .update(album)
              .set({ version: sql`${album.version} + 1`, updatedAt: now, updatedByAdminId: adminId })
              .where(eq(album.albumId, alb.albumId));
          }
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "photos", entityId: id });
          return updated;
        }
        case "news": {
          const parsed = newsWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(news).where(eq(news.contentId, id)).for("update");
          if (!existing) throw new CmsError(404, "NEWS_NOT_FOUND", "Berita tidak ditemukan.");
          if (parsed.version !== existing.version) {
            throw new CmsError(409, "STALE_VERSION", "Data berita telah berubah. Muat ulang.");
          }
          if (parsed.featuredImageId) await assertImageExists(tx, parsed.featuredImageId);
          const [updated] = await tx
            .update(news)
            .set({
              title: parsed.title,
              slug: parsed.slug,
              category: parsed.category,
              author: parsed.author,
              featuredImageId: parsed.featuredImageId,
              featuredAlt: parsed.featuredAlt,
              body: sanitizeRichHtml(parsed.body),
              publishDate: parsed.publishDate,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(news.contentId, id))
            .returning();
          if (updated.publishStatus === "Published") {
            await validateNewsForPublication(tx, updated, true);
          }
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "news", entityId: id });
          return updated;
        }
        case "agendas": {
          const parsed = agendaWriteSchema.parse(rawBody);
          const [existing] = await tx.select().from(agenda).where(eq(agenda.contentId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Agenda tidak ditemukan.");
          if (parsed.version !== existing.version) {
            throw new CmsError(409, "STALE_VERSION", "Data agenda telah berubah. Muat ulang.");
          }
          const [updated] = await tx
            .update(agenda)
            .set({
              title: parsed.title,
              slug: parsed.slug,
              divisionId: parsed.divisionId,
              eventDateTime: new Date(parsed.eventDateTime),
              location: parsed.location,
              link: parsed.link,
              version: existing.version + 1,
              updatedAt: now,
              updatedByAdminId: adminId,
            })
            .where(eq(agenda.contentId, id))
            .returning();
          await recordCmsAudit(tx, { adminId, action: "update", entityType: "agendas", entityId: id });
          return updated;
        }
      }
    });
  } catch (err) {
    if (err instanceof CmsError) throw err;
    mapPgError(err, "write");
  }
}

export async function deleteCmsItem(
  type: CmsType,
  id: number,
  expectedVersion: number,
  adminId: number
) {
  if (SINGLETON_CMS_TYPES.has(type)) {
    throw new CmsError(405, "METHOD_NOT_ALLOWED", "Data tunggal tidak dapat dihapus.");
  }

  try {
    await db.transaction(async (tx) => {
      const now = new Date();
      switch (type) {
        case "periods": {
          const [existing] = await tx.select().from(period).where(eq(period.periodId, id)).for("update");
          if (!existing) throw new CmsError(404, "PERIOD_NOT_FOUND", "Periode tidak ditemukan.");
          if (existing.version !== expectedVersion) throw new CmsError(409, "STALE_VERSION", "Versi data usang.");
          if (existing.isActive) {
            throw new CmsError(409, "DEPENDENCY_CONFLICT", "Periode yang sedang aktif tidak dapat dihapus.");
          }
          const [hasOfficer] = await tx.select({ id: officer.officerId }).from(officer).where(eq(officer.periodId, id)).limit(1);
          if (hasOfficer) {
            throw new CmsError(409, "DEPENDENCY_CONFLICT", "Periode masih memiliki data pengurus dan tidak dapat dihapus.");
          }
          await tx.delete(period).where(eq(period.periodId, id));
          break;
        }
        case "divisions": {
          const [existing] = await tx.select().from(division).where(eq(division.divisionId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Divisi tidak ditemukan.");
          if (existing.version !== expectedVersion) throw new CmsError(409, "STALE_VERSION", "Versi data usang.");
          await tx.delete(division).where(eq(division.divisionId, id));
          break;
        }
        case "officers": {
          const [existing] = await tx.select().from(officer).where(eq(officer.officerId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Pengurus tidak ditemukan.");
          if (existing.version !== expectedVersion) throw new CmsError(409, "STALE_VERSION", "Versi data usang.");
          await tx.delete(officer).where(eq(officer.officerId, id));
          break;
        }
        case "team-photos": {
          const [existing] = await tx.select().from(teamPhoto).where(eq(teamPhoto.teamPhotoId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Foto tim tidak ditemukan.");
          if (existing.version !== expectedVersion) throw new CmsError(409, "STALE_VERSION", "Versi data usang.");
          await tx.delete(teamPhoto).where(eq(teamPhoto.teamPhotoId, id));
          break;
        }
        case "programs": {
          const [existing] = await tx.select().from(program).where(eq(program.contentId, id)).for("update");
          if (!existing) throw new CmsError(404, "PROGRAM_NOT_FOUND", "Program tidak ditemukan.");
          if (existing.version !== expectedVersion) throw new CmsError(409, "STALE_VERSION", "Versi data usang.");
          await tx.delete(program).where(eq(program.contentId, id));
          break;
        }
        case "progress-notes": {
          const [existing] = await tx.select().from(progressNote).where(eq(progressNote.noteId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Catatan progres tidak ditemukan.");
          if (existing.version !== expectedVersion) throw new CmsError(409, "STALE_VERSION", "Versi data usang.");
          await tx.select().from(program).where(eq(program.contentId, existing.programId)).for("update");
          await tx.delete(progressNote).where(eq(progressNote.noteId, id));
          await tx
            .update(program)
            .set({ version: sql`${program.version} + 1`, updatedAt: now, updatedByAdminId: adminId })
            .where(eq(program.contentId, existing.programId));
          break;
        }
        case "impact-metrics": {
          const [existing] = await tx.select().from(impactMetric).where(eq(impactMetric.metricId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Metrik dampak tidak ditemukan.");
          if (existing.version !== expectedVersion) throw new CmsError(409, "STALE_VERSION", "Versi data usang.");
          const [parent] = await tx.select().from(program).where(eq(program.contentId, existing.programId)).for("update");
          await tx.delete(impactMetric).where(eq(impactMetric.metricId, id));
          if (parent && parent.publishStatus === "Published") {
            await validateProgramForPublication(tx, parent, true);
          }
          if (parent) {
            await tx
              .update(program)
              .set({ version: sql`${program.version} + 1`, updatedAt: now, updatedByAdminId: adminId })
              .where(eq(program.contentId, parent.contentId));
          }
          break;
        }
        case "albums": {
          const [existing] = await tx.select().from(album).where(eq(album.albumId, id)).for("update");
          if (!existing) throw new CmsError(404, "ALBUM_NOT_FOUND", "Album tidak ditemukan.");
          if (existing.version !== expectedVersion) throw new CmsError(409, "STALE_VERSION", "Versi data usang.");
          await tx.delete(album).where(eq(album.albumId, id));
          if (existing.programId) {
            const [parentProg] = await tx
              .select()
              .from(program)
              .where(eq(program.contentId, existing.programId))
              .for("update");
            if (parentProg && parentProg.publishStatus === "Published") {
              await validateProgramForPublication(tx, parentProg, true);
            }
          }
          break;
        }
        case "photos": {
          const [existing] = await tx.select().from(photo).where(eq(photo.photoId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Foto tidak ditemukan.");
          if (existing.version !== expectedVersion) throw new CmsError(409, "STALE_VERSION", "Versi data usang.");
          const [parentAlb] = await tx.select().from(album).where(eq(album.albumId, existing.albumId)).for("update");
          await tx.delete(photo).where(eq(photo.photoId, id));
          if (parentAlb && parentAlb.publishStatus === "Published") {
            await validateAlbumForPublication(tx, parentAlb.albumId, true);
          }
          if (parentAlb) {
            await tx
              .update(album)
              .set({ version: sql`${album.version} + 1`, updatedAt: now, updatedByAdminId: adminId })
              .where(eq(album.albumId, parentAlb.albumId));
          }
          break;
        }
        case "news": {
          const [existing] = await tx.select().from(news).where(eq(news.contentId, id)).for("update");
          if (!existing) throw new CmsError(404, "NEWS_NOT_FOUND", "Berita tidak ditemukan.");
          if (existing.version !== expectedVersion) throw new CmsError(409, "STALE_VERSION", "Versi data usang.");
          await tx.delete(news).where(eq(news.contentId, id));
          break;
        }
        case "agendas": {
          const [existing] = await tx.select().from(agenda).where(eq(agenda.contentId, id)).for("update");
          if (!existing) throw new CmsError(404, "NOT_FOUND", "Agenda tidak ditemukan.");
          if (existing.version !== expectedVersion) throw new CmsError(409, "STALE_VERSION", "Versi data usang.");
          await tx.delete(agenda).where(eq(agenda.contentId, id));
          break;
        }
      }

      await recordCmsAudit(tx, {
        adminId,
        action: "delete",
        entityType: type,
        entityId: id,
      });
    });
  } catch (err) {
    if (err instanceof CmsError) throw err;
    mapPgError(err, "delete");
  }
}

export async function setEditorialPublishStatus(params: {
  type: CmsType;
  id: number;
  target: "Published" | "Draft";
  expectedVersion: number;
  adminId: number;
}) {
  if (!EDITORIAL_CMS_TYPES.has(params.type)) {
    throw new CmsError(405, "METHOD_NOT_ALLOWED", "Tipe konten ini tidak memiliki status publikasi.");
  }

  return db.transaction(async (tx) => {
    const now = new Date();
    const action = params.target === "Published" ? "publish" : "withdraw";

    switch (params.type) {
      case "programs": {
        const [existing] = await tx
          .select()
          .from(program)
          .where(eq(program.contentId, params.id))
          .for("update");
        if (!existing) throw new CmsError(404, "PROGRAM_NOT_FOUND", "Program tidak ditemukan.");
        if (existing.version !== params.expectedVersion) {
          throw new CmsError(409, "STALE_VERSION", "Data program telah berubah. Muat ulang.");
        }
        if (params.target === "Published") {
          await validateProgramForPublication(tx, existing, false);
        }
        const [updated] = await tx
          .update(program)
          .set({
            publishStatus: params.target,
            version: existing.version + 1,
            updatedAt: now,
            updatedByAdminId: params.adminId,
          })
          .where(eq(program.contentId, params.id))
          .returning();
        await recordCmsAudit(tx, {
          adminId: params.adminId,
          action,
          entityType: "programs",
          entityId: params.id,
        });
        return updated;
      }
      case "albums": {
        const [existing] = await tx
          .select()
          .from(album)
          .where(eq(album.albumId, params.id))
          .for("update");
        if (!existing) throw new CmsError(404, "ALBUM_NOT_FOUND", "Album tidak ditemukan.");
        if (existing.version !== params.expectedVersion) {
          throw new CmsError(409, "STALE_VERSION", "Data album telah berubah. Muat ulang.");
        }
        if (params.target === "Published") {
          await validateAlbumForPublication(tx, existing.albumId, false);
        }
        const [updated] = await tx
          .update(album)
          .set({
            publishStatus: params.target,
            version: existing.version + 1,
            updatedAt: now,
            updatedByAdminId: params.adminId,
          })
          .where(eq(album.albumId, params.id))
          .returning();
        if (params.target === "Draft" && existing.programId) {
          const [parentProg] = await tx
            .select()
            .from(program)
            .where(eq(program.contentId, existing.programId))
            .for("update");
          if (parentProg && parentProg.publishStatus === "Published") {
            await validateProgramForPublication(tx, parentProg, true);
          }
        }
        await recordCmsAudit(tx, {
          adminId: params.adminId,
          action,
          entityType: "albums",
          entityId: params.id,
        });
        return updated;
      }
      case "news": {
        const [existing] = await tx
          .select()
          .from(news)
          .where(eq(news.contentId, params.id))
          .for("update");
        if (!existing) throw new CmsError(404, "NEWS_NOT_FOUND", "Berita tidak ditemukan.");
        if (existing.version !== params.expectedVersion) {
          throw new CmsError(409, "STALE_VERSION", "Data berita telah berubah. Muat ulang.");
        }
        if (params.target === "Published") {
          await validateNewsForPublication(tx, existing, false);
        }
        const [updated] = await tx
          .update(news)
          .set({
            publishStatus: params.target,
            version: existing.version + 1,
            updatedAt: now,
            updatedByAdminId: params.adminId,
          })
          .where(eq(news.contentId, params.id))
          .returning();
        await recordCmsAudit(tx, {
          adminId: params.adminId,
          action,
          entityType: "news",
          entityId: params.id,
        });
        return updated;
      }
      case "agendas": {
        const [existing] = await tx
          .select()
          .from(agenda)
          .where(eq(agenda.contentId, params.id))
          .for("update");
        if (!existing) throw new CmsError(404, "NOT_FOUND", "Agenda tidak ditemukan.");
        if (existing.version !== params.expectedVersion) {
          throw new CmsError(409, "STALE_VERSION", "Data agenda telah berubah. Muat ulang.");
        }
        const [updated] = await tx
          .update(agenda)
          .set({
            publishStatus: params.target,
            version: existing.version + 1,
            updatedAt: now,
            updatedByAdminId: params.adminId,
          })
          .where(eq(agenda.contentId, params.id))
          .returning();
        await recordCmsAudit(tx, {
          adminId: params.adminId,
          action,
          entityType: "agendas",
          entityId: params.id,
        });
        return updated;
      }
      default:
        throw new CmsError(405, "METHOD_NOT_ALLOWED", "Tipe konten tidak mendukung publikasi.");
    }
  });
}

export async function activatePeriodAtomic(
  periodId: number,
  expectedVersion: number,
  adminId: number
) {
  return db.transaction(async (tx) => {
    const lockId = advisoryLockKey("period", "active_selection");
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${lockId})`);

    const [target] = await tx
      .select()
      .from(period)
      .where(eq(period.periodId, periodId))
      .for("update");

    if (!target) {
      throw new CmsError(404, "PERIOD_NOT_FOUND", "Periode yang dipilih tidak ditemukan.");
    }
    if (target.version !== expectedVersion) {
      throw new CmsError(409, "STALE_VERSION", "Data periode telah berubah. Muat ulang.");
    }

    const now = new Date();
    // Deactivate all other periods first, then activate target in one transaction
    await tx
      .update(period)
      .set({
        isActive: false,
        version: sql`${period.version} + 1`,
        updatedAt: now,
        updatedByAdminId: adminId,
      })
      .where(and(eq(period.isActive, true), ne(period.periodId, periodId)));

    const [activated] = await tx
      .update(period)
      .set({
        isActive: true,
        version: target.version + 1,
        updatedAt: now,
        updatedByAdminId: adminId,
      })
      .where(eq(period.periodId, periodId))
      .returning();

    await recordCmsAudit(tx, {
      adminId,
      action: "activate_period",
      entityType: "periods",
      entityId: periodId,
    });

    return activated;
  });
}
