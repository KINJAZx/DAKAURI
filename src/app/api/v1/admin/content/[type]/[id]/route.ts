import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { requireAdminApi } from "@/lib/auth/session";
import {
  jsonError,
  jsonNoContent,
  jsonOk,
  parseIfMatchVersion,
  parsePositiveInt,
  zodToFieldErrors,
} from "@/lib/http/responses";
import {
  CmsError,
  deleteCmsItem,
  getCmsItemById,
  isCmsType,
  updateCmsItem,
} from "@/lib/services/cmsService";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const guard = await requireAdminApi(req, { requireCsrf: false });
  if (!guard.ok) return guard.response;

  const { type, id } = await context.params;
  if (!isCmsType(type)) {
    return jsonError(404, "UNKNOWN_CONTENT_TYPE", "Tipe konten CMS tidak dikenal.");
  }
  const numId = parsePositiveInt(id);
  if (!numId) {
    return jsonError(404, "NOT_FOUND", "ID konten tidak valid.");
  }

  const item = await getCmsItemById(type, numId);
  if (!item) {
    return jsonError(404, "NOT_FOUND", "Data tidak ditemukan.");
  }
  return jsonOk(item);
}

export async function PUT(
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
    const updated = await updateCmsItem(type, numId, body, guard.session.admin.adminId);
    return jsonOk(updated);
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(400, "VALIDATION_ERROR", "Periksa isian yang belum valid.", zodToFieldErrors(err));
    }
    if (err instanceof CmsError) {
      return jsonError(err.status, err.code, err.message, err.fields);
    }
    return jsonError(500, "INTERNAL_ERROR", "Gagal memperbarui data.");
  }
}

export async function DELETE(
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

  const expectedVersion = parseIfMatchVersion(req);
  if (!expectedVersion) {
    return jsonError(
      400,
      "VALIDATION_ERROR",
      "Header If-Match berisi versi data terakhir wajib disertakan untuk penghapusan."
    );
  }

  try {
    await deleteCmsItem(type, numId, expectedVersion, guard.session.admin.adminId);
    return jsonNoContent();
  } catch (err) {
    if (err instanceof CmsError) {
      return jsonError(err.status, err.code, err.message, err.fields);
    }
    return jsonError(500, "INTERNAL_ERROR", "Gagal menghapus data.");
  }
}
