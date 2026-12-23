import { NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth/session";
import { jsonCreated, jsonError } from "@/lib/http/responses";
import {
  MAX_PDF_BYTES,
  MediaValidationError,
  processAndStorePdf,
} from "@/lib/media/pipeline";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi(req, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return jsonError(400, "INVALID_PDF_TYPE", "Gagal membaca unggahan multipart PDF.");
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return jsonError(400, "INVALID_PDF_TYPE", "Field 'file' berupa berkas PDF wajib disertakan.");
  }

  if (file.size > MAX_PDF_BYTES) {
    return jsonError(
      413,
      "PDF_TOO_LARGE",
      "Ukuran PDF melebihi batas maksimum 10 MB (10.000.000 byte)."
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const result = await processAndStorePdf({
      buffer,
      declaredMime: file.type || null,
      ownerAdminId: guard.session.admin.adminId,
    });
    return jsonCreated(result);
  } catch (err) {
    if (err instanceof MediaValidationError) {
      return jsonError(err.status, err.code, err.message);
    }
    return jsonError(500, "INTERNAL_ERROR", "Gagal memproses berkas PDF.");
  }
}
