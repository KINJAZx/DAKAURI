import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { requireAdminApi } from "@/lib/auth/session";
import { jsonError, jsonOk, parsePositiveInt, zodToFieldErrors } from "@/lib/http/responses";
import { activatePeriodAtomic, CmsError } from "@/lib/services/cmsService";
import { versionOnlySchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi(req, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const periodId = parsePositiveInt(id);
  if (!periodId) {
    return jsonError(404, "PERIOD_NOT_FOUND", "ID periode tidak valid.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "Format JSON tidak valid.");
  }

  try {
    const parsed = versionOnlySchema.parse(body);
    const activated = await activatePeriodAtomic(
      periodId,
      parsed.version,
      guard.session.admin.adminId
    );
    return jsonOk(activated);
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(400, "VALIDATION_ERROR", "Versi periode wajib disertakan.", zodToFieldErrors(err));
    }
    if (err instanceof CmsError) {
      return jsonError(err.status, err.code, err.message, err.fields);
    }
    return jsonError(500, "INTERNAL_ERROR", "Gagal mengaktifkan periode.");
  }
}
