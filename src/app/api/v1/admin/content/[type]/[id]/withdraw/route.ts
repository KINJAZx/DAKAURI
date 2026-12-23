import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { requireAdminApi } from "@/lib/auth/session";
import { jsonError, jsonOk, parsePositiveInt, zodToFieldErrors } from "@/lib/http/responses";
import { CmsError, isCmsType, setEditorialPublishStatus } from "@/lib/services/cmsService";
import { versionOnlySchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const guard = await requireAdminApi(req, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  const { type, id } = await context.params;
  if (!isCmsType(type)) {
    return jsonError(404, "UNKNOWN_CONTENT_TYPE", "Tipe konten CMS tidak dikenal.");
  }
  const numId = parsePositiveInt(id);
  if (!numId) {
    return jsonError(404, "NOT_FOUND", "ID konten tidak valid.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "Format JSON tidak valid.");
  }

  try {
    const parsed = versionOnlySchema.parse(body);
    const updated = await setEditorialPublishStatus({
      type,
      id: numId,
      target: "Draft",
      expectedVersion: parsed.version,
      adminId: guard.session.admin.adminId,
    });
    return jsonOk(updated);
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(400, "VALIDATION_ERROR", "Versi data tidak valid.", zodToFieldErrors(err));
    }
    if (err instanceof CmsError) {
      return jsonError(err.status, err.code, err.message, err.fields);
    }
    return jsonError(500, "INTERNAL_ERROR", "Gagal menarik publikasi konten.");
  }
}
