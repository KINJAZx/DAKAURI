import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { requireAdminApi } from "@/lib/auth/session";
import { jsonCreated, jsonError, jsonOk, zodToFieldErrors } from "@/lib/http/responses";
import {
  CmsError,
  createCmsItem,
  isCmsType,
  listCmsItems,
} from "@/lib/services/cmsService";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ type: string }> }
) {
  const guard = await requireAdminApi(req, { requireCsrf: false });
  if (!guard.ok) return guard.response;

  const { type } = await context.params;
  if (!isCmsType(type)) {
    return jsonError(404, "UNKNOWN_CONTENT_TYPE", "Tipe konten CMS tidak dikenal.");
  }

  try {
    const data = await listCmsItems(type);
    return jsonOk(data);
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat daftar konten CMS.");
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ type: string }> }
) {
  const guard = await requireAdminApi(req, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  const { type } = await context.params;
  if (!isCmsType(type)) {
    return jsonError(404, "UNKNOWN_CONTENT_TYPE", "Tipe konten CMS tidak dikenal.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "Format JSON tidak valid.");
  }

  try {
    const created = await createCmsItem(type, body, guard.session.admin.adminId);
    return jsonCreated(created);
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(400, "VALIDATION_ERROR", "Periksa isian yang belum valid.", zodToFieldErrors(err));
    }
    if (err instanceof CmsError) {
      return jsonError(err.status, err.code, err.message, err.fields);
    }
    return jsonError(500, "INTERNAL_ERROR", "Gagal menyimpan data baru.");
  }
}
