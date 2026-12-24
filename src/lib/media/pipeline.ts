import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { album, mediaAsset, news, officer, photo, program, teamPhoto } from "@/db/schema";
import { getPrivateStorageDir } from "@/lib/env";
import { recordCmsAudit } from "@/lib/auth/session";

export const MAX_IMAGE_BYTES = 5_000_000;
export const MAX_PDF_BYTES = 10_000_000;
const MAX_IMAGE_WIDTH = 1920;
const MAX_DECODED_PIXELS = 40_000_000;
const WEBP_QUALITY = 80;

export class MediaValidationError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function detectImageMagicType(buf: Buffer): "jpeg" | "png" | "webp" | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "png";
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

export function validatePdfBuffer(buf: Buffer): void {
  if (buf.length === 0) {
    throw new MediaValidationError(400, "INVALID_PDF_TYPE", "Berkas PDF kosong.");
  }
  if (buf.length > MAX_PDF_BYTES) {
    throw new MediaValidationError(
      413,
      "PDF_TOO_LARGE",
      "Ukuran PDF melebihi batas maksimum 10 MB (10.000.000 byte)."
    );
  }
  if (buf.subarray(0, 5).toString("ascii") !== "%PDF-") {
    throw new MediaValidationError(
      400,
      "INVALID_PDF_TYPE",
      "Berkas bukan PDF yang valid berdasarkan pemeriksaan magic bytes."
    );
  }
  const textSample = buf.toString("latin1");
  if (!textSample.includes("%%EOF")) {
    throw new MediaValidationError(400, "INVALID_PDF_TYPE", "Struktur berkas PDF tidak lengkap.");
  }
  if (/\/(JavaScript|JS|Launch|OpenAction)\b/.test(textSample)) {
    throw new MediaValidationError(
      400,
      "INVALID_PDF_TYPE",
      "Berkas PDF tidak boleh mengandung skrip aktif."
    );
  }
}

export async function processAndStoreImage(params: {
  buffer: Buffer;
  declaredMime?: string | null;
  ownerAdminId: number;
  publicationConsent?: boolean;
  consentRef?: string | null;
}) {
  const { buffer, declaredMime, ownerAdminId } = params;
  if (buffer.length === 0) {
    throw new MediaValidationError(400, "INVALID_FILE_TYPE", "Berkas gambar kosong.");
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new MediaValidationError(
      413,
      "FILE_TOO_LARGE",
      "Ukuran gambar melebihi batas maksimum 5 MB (5.000.000 byte)."
    );
  }

  const magic = detectImageMagicType(buffer);
  if (!magic) {
    throw new MediaValidationError(
      400,
      "INVALID_FILE_TYPE",
      "Format gambar harus JPG, PNG, atau WebP yang valid."
    );
  }

  if (declaredMime) {
    const normalizedMime = declaredMime.toLowerCase().trim();
    const mimeOk =
      (magic === "jpeg" && (normalizedMime === "image/jpeg" || normalizedMime === "image/jpg")) ||
      (magic === "png" && normalizedMime === "image/png") ||
      (magic === "webp" && normalizedMime === "image/webp") ||
      normalizedMime === "application/octet-stream";
    if (!mimeOk) {
      throw new MediaValidationError(
        400,
        "INVALID_FILE_TYPE",
        "Tipe MIME berkas tidak cocok dengan isi gambar asli."
      );
    }
  }

  let outputBuffer: Buffer;
  let width: number;
  let height: number;
  try {
    // Auto-orient, strip EXIF/GPS (default sharp omits metadata), cap pixels, resize <= 1920, convert WebP
    const meta = await sharp(buffer, { limitInputPixels: MAX_DECODED_PIXELS }).metadata();
    if (!meta.width || !meta.height) {
      throw new MediaValidationError(400, "INVALID_FILE_TYPE", "Dimensi gambar tidak terbaca.");
    }
    const processed = await sharp(buffer, { limitInputPixels: MAX_DECODED_PIXELS })
      .rotate()
      .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY })
      .toBuffer({ resolveWithObject: true });

    outputBuffer = processed.data;
    width = processed.info.width;
    height = processed.info.height;
    if (!width || !height) {
      throw new MediaValidationError(400, "INVALID_FILE_TYPE", "Gagal memverifikasi dimensi WebP.");
    }
  } catch (err) {
    if (err instanceof MediaValidationError) throw err;
    throw new MediaValidationError(
      400,
      "INVALID_FILE_TYPE",
      "Berkas gambar rusak atau tidak dapat diproses."
    );
  }

  const storageKey = `img/${crypto.randomUUID()}.webp`;
  const fullPath = resolvePrivateStoragePath(storageKey);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, outputBuffer);

  try {
    const [asset] = await db.transaction(async (tx) => {
      const inserted = await tx
        .insert(mediaAsset)
        .values({
          storageKey,
          kind: "Image",
          sizeBytes: outputBuffer.length,
          width,
          height,
          state: "Ready",
          publicationConsent: params.publicationConsent ?? false,
          consentRef: params.consentRef ?? null,
          ownerAdminId,
        })
        .returning();

      await recordCmsAudit(tx, {
        adminId: ownerAdminId,
        action: "upload_image",
        entityType: "media_asset",
        entityId: inserted[0].assetId,
      });

      return inserted;
    });

    return {
      assetId: asset.assetId,
      kind: asset.kind,
      sizeBytes: asset.sizeBytes,
      width: asset.width!,
      height: asset.height!,
      publicationConsent: asset.publicationConsent,
    };
  } catch (err) {
    await fs.unlink(fullPath).catch(() => {});
    throw err;
  }
}

export async function processAndStorePdf(params: {
  buffer: Buffer;
  declaredMime?: string | null;
  ownerAdminId: number;
  publicationConsent?: boolean;
  consentRef?: string | null;
}) {
  const { buffer, declaredMime, ownerAdminId } = params;
  validatePdfBuffer(buffer);
  if (
    declaredMime &&
    declaredMime.toLowerCase().trim() !== "application/pdf" &&
    declaredMime.toLowerCase().trim() !== "application/octet-stream"
  ) {
    throw new MediaValidationError(
      400,
      "INVALID_PDF_TYPE",
      "Tipe MIME berkas harus application/pdf."
    );
  }

  const storageKey = `pdf/${crypto.randomUUID()}.pdf`;
  const fullPath = resolvePrivateStoragePath(storageKey);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);

  try {
    const [asset] = await db.transaction(async (tx) => {
      const inserted = await tx
        .insert(mediaAsset)
        .values({
          storageKey,
          kind: "PDF",
          sizeBytes: buffer.length,
          width: null,
          height: null,
          state: "Ready",
          publicationConsent: params.publicationConsent ?? true,
          consentRef: params.consentRef ?? null,
          ownerAdminId,
        })
        .returning();

      await recordCmsAudit(tx, {
        adminId: ownerAdminId,
        action: "upload_pdf",
        entityType: "media_asset",
        entityId: inserted[0].assetId,
      });

      return inserted;
    });

    return {
      assetId: asset.assetId,
      kind: asset.kind,
      sizeBytes: asset.sizeBytes,
    };
  } catch (err) {
    await fs.unlink(fullPath).catch(() => {});
    throw err;
  }
}

export function resolvePrivateStoragePath(storageKey: string): string {
  const base = getPrivateStorageDir();
  const normalized = path.normalize(storageKey).replace(/^(\.\.(\/|\\|$))+/, "");
  const target = path.resolve(base, normalized);
  if (!target.startsWith(base)) {
    throw new Error("Invalid storage key path");
  }
  return target;
}

export async function readPrivateStorageBytes(storageKey: string): Promise<Buffer | null> {
  try {
    return await fs.readFile(resolvePrivateStoragePath(storageKey));
  } catch {
    return null;
  }
}

export async function deletePrivateStorageFile(storageKey: string): Promise<void> {
  await fs.unlink(resolvePrivateStoragePath(storageKey)).catch(() => {});
}

/**
 * Updates consent on a media asset.
 * Revocation (`publicationConsent = false`) atomically revokes the asset across ALL usages,
 * withdraws incomplete published albums/news/featured programs to Draft, and audits every change.
 */
export async function updateMediaConsent(params: {
  assetId: number;
  publicationConsent: boolean;
  consentRef?: string | null;
  adminId: number;
}) {
  const now = new Date();
  let storageKeyToDelete: string | null = null;

  const result = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(mediaAsset)
      .where(eq(mediaAsset.assetId, params.assetId))
      .for("update");

    if (!existing) {
      throw new MediaValidationError(404, "MEDIA_NOT_FOUND", "Media tidak ditemukan.");
    }

    if (params.publicationConsent) {
      if (existing.state === "Revoked") {
        throw new MediaValidationError(
          409,
          "MEDIA_REVOKED",
          "Izin media yang telah dicabut tidak dapat diaktifkan kembali secara otomatis. Unggah ulang setelah tinjauan baru."
        );
      }
      const trimmedRef = params.consentRef?.trim();
      if (!trimmedRef) {
        throw new MediaValidationError(
          400,
          "CONSENT_REF_REQUIRED",
          "Referensi bukti izin wajib diisi untuk menyetujui publikasi media."
        );
      }
      const [updated] = await tx
        .update(mediaAsset)
        .set({
          publicationConsent: true,
          consentRef: trimmedRef,
        })
        .where(eq(mediaAsset.assetId, params.assetId))
        .returning();

      await recordCmsAudit(tx, {
        adminId: params.adminId,
        action: "approve_media_consent",
        entityType: "media_asset",
        entityId: params.assetId,
      });

      return { asset: updated, withdrawnAlbums: [] as number[], withdrawnNews: [] as number[], withdrawnPrograms: [] as number[] };
    }

    // Revocation path — never block revocation even if parent becomes incomplete
    const [revoked] = await tx
      .update(mediaAsset)
      .set({
        state: "Revoked",
        publicationConsent: false,
        revokedAt: now,
      })
      .where(eq(mediaAsset.assetId, params.assetId))
      .returning();

    storageKeyToDelete = revoked.storageKey;

    // 1. Revoke officer portrait consents using this asset
    await tx
      .update(officer)
      .set({
        photoConsent: false,
        version: sql`${officer.version} + 1`,
        updatedAt: now,
        updatedByAdminId: params.adminId,
      })
      .where(eq(officer.photoId, params.assetId));
    await tx
      .update(teamPhoto)
      .set({
        photoConsent: false,
        version: sql`${teamPhoto.version} + 1`,
        updatedAt: now,
        updatedByAdminId: params.adminId,
      })
      .where(eq(teamPhoto.photoId, params.assetId));

    // 2. Revoke gallery photo consents using this asset and check parent albums
    const affectedPhotos = await tx
      .update(photo)
      .set({
        publicationConsent: false,
        version: sql`${photo.version} + 1`,
        updatedAt: now,
        updatedByAdminId: params.adminId,
      })
      .where(eq(photo.assetId, params.assetId))
      .returning({ albumId: photo.albumId });

    const candidateAlbumIds = Array.from(new Set(affectedPhotos.map((p) => p.albumId)));
    const withdrawnAlbums: number[] = [];
    const affectedProgramIds = new Set<number>();

    for (const albId of candidateAlbumIds) {
      const [alb] = await tx.select().from(album).where(eq(album.albumId, albId)).for("update");
      if (!alb) continue;
      if (alb.programId) affectedProgramIds.add(alb.programId);
      if (alb.publishStatus === "Published") {
        const remainingEligible = await tx
          .select({ photoId: photo.photoId })
          .from(photo)
          .innerJoin(mediaAsset, eq(photo.assetId, mediaAsset.assetId))
          .where(
            and(
              eq(photo.albumId, albId),
              eq(photo.publicationConsent, true),
              sql`length(trim(${photo.altText})) > 0`,
              eq(mediaAsset.state, "Ready"),
              eq(mediaAsset.publicationConsent, true)
            )
          )
          .limit(1);

        if (remainingEligible.length === 0) {
          await tx
            .update(album)
            .set({
              publishStatus: "Draft",
              version: sql`${album.version} + 1`,
              updatedAt: now,
              updatedByAdminId: params.adminId,
            })
            .where(eq(album.albumId, albId));
          withdrawnAlbums.push(albId);
          await recordCmsAudit(tx, {
            adminId: params.adminId,
            action: "withdraw_on_media_revoke",
            entityType: "albums",
            entityId: albId,
          });
        }
      }
    }

    // 3. Withdraw published news referencing this asset
    const withdrawnNewsRows = await tx
      .update(news)
      .set({
        publishStatus: "Draft",
        version: sql`${news.version} + 1`,
        updatedAt: now,
        updatedByAdminId: params.adminId,
      })
      .where(and(eq(news.featuredImageId, params.assetId), eq(news.publishStatus, "Published")))
      .returning({ contentId: news.contentId });

    const withdrawnNews = withdrawnNewsRows.map((n) => n.contentId);
    for (const nId of withdrawnNews) {
      await recordCmsAudit(tx, {
        adminId: params.adminId,
        action: "withdraw_on_media_revoke",
        entityType: "news",
        entityId: nId,
      });
    }

    // 4. Re-check published featured programs referencing this asset directly or via linked album
    const directPrograms = await tx
      .select({ contentId: program.contentId })
      .from(program)
      .where(eq(program.coverImageId, params.assetId));
    for (const dp of directPrograms) affectedProgramIds.add(dp.contentId);

    const withdrawnPrograms: number[] = [];
    if (affectedProgramIds.size > 0) {
      const progRows = await tx
        .select()
        .from(program)
        .where(
          and(
            inArray(program.contentId, Array.from(affectedProgramIds)),
            eq(program.publishStatus, "Published"),
            eq(program.isFeatured, true)
          )
        )
        .for("update");

      for (const prog of progRows) {
        let hasPermittedCover = false;
        if (prog.coverImageId && prog.coverAlt?.trim()) {
          const [cov] = await tx
            .select()
            .from(mediaAsset)
            .where(
              and(
                eq(mediaAsset.assetId, prog.coverImageId),
                eq(mediaAsset.state, "Ready"),
                eq(mediaAsset.publicationConsent, true)
              )
            )
            .limit(1);
          hasPermittedCover = Boolean(cov);
        }

        let hasPermittedAlbumPhoto = false;
        if (!hasPermittedCover) {
          const linkedPhotos = await tx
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
          hasPermittedAlbumPhoto = linkedPhotos.length > 0;
        }

        if (!hasPermittedCover && !hasPermittedAlbumPhoto) {
          await tx
            .update(program)
            .set({
              publishStatus: "Draft",
              version: sql`${program.version} + 1`,
              updatedAt: now,
              updatedByAdminId: params.adminId,
            })
            .where(eq(program.contentId, prog.contentId));
          withdrawnPrograms.push(prog.contentId);
          await recordCmsAudit(tx, {
            adminId: params.adminId,
            action: "withdraw_on_media_revoke",
            entityType: "programs",
            entityId: prog.contentId,
          });
        }
      }
    }

    await recordCmsAudit(tx, {
      adminId: params.adminId,
      action: "revoke_media_consent",
      entityType: "media_asset",
      entityId: params.assetId,
    });

    return { asset: revoked, withdrawnAlbums, withdrawnNews, withdrawnPrograms };
  });

  if (storageKeyToDelete) {
    await deletePrivateStorageFile(storageKeyToDelete);
  }

  return result;
}
