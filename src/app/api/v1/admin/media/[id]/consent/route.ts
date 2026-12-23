import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { requireAdminApi } from "@/lib/auth/session";
import { jsonError, jsonOk, parsePositiveInt, zodToFieldErrors } from "@/lib/http/responses";
import { MediaValidationError, updateMediaConsent } from "@/lib/media/pipeline";
import { mediaConsentSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi(req, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const assetId = parsePositiveInt(id);
  if (!assetId) return jsonError(404, "MEDIA_NOT_FOUND", "Media tidak ditemukan.");

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "Format JSON tidak valid.");
  }

  try {
    const parsed = mediaConsentSchema.parse(body);
    const result = await updateMediaConsent({
      assetId,
      publicationConsent: parsed.publicationConsent,
      consentRef: parsed.consentRef,
      adminId: guard.session.admin.adminId,
    });
    return jsonOk({
      assetId: result.asset.assetId,
      state: result.asset.state,
      publicationConsent: result.asset.publicationConsent,
      withdrawnAlbums: result.withdrawnAlbums,
      withdrawnNews: result.withdrawnNews,
      withdrawnPrograms: result.withdrawnPrograms,
    });
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(400, "VALIDATION_ERROR", "Input izin media tidak valid.", zodToFieldErrors(err));
    }
    if (err instanceof MediaValidationError) {
      return jsonError(err.status, err.code, err.message);
    }
    return jsonError(500, "INTERNAL_ERROR", "Gagal memperbarui status izin media.");
  }
}
