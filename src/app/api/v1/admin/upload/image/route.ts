import { NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth/session";
import { jsonCreated, jsonError } from "@/lib/http/responses";
import {
  MAX_IMAGE_BYTES,
  MediaValidationError,
  processAndStoreImage,
} from "@/lib/media/pipeline";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi(req, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return jsonError(400, "INVALID_FILE_TYPE", "Gagal membaca unggahan multipart gambar.");
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return jsonError(400, "INVALID_FILE_TYPE", "Field 'file' berupa berkas gambar wajib disertakan.");
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return jsonError(
      413,
      "FILE_TOO_LARGE",
      "Ukuran gambar melebihi batas maksimum 5 MB (5.000.000 byte)."
    );
  }

  const consentRaw = formData.get("publicationConsent");
  const consentRefRaw = formData.get("consentRef");
  const publicationConsent = consentRaw === "true";
  const consentRef =
    typeof consentRefRaw === "string" && consentRefRaw.trim().length > 0
      ? consentRefRaw.trim()
      : null;

  if (publicationConsent && !consentRef) {
    return jsonError(
      400,
      "CONSENT_REF_REQUIRED",
      "Referensi bukti izin (consentRef) wajib diisi bila menyetujui izin publikasi saat unggah."
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const result = await processAndStoreImage({
      buffer,
      declaredMime: file.type || null,
      ownerAdminId: guard.session.admin.adminId,
      publicationConsent,
      consentRef,
    });
    return jsonCreated(result);
  } catch (err) {
    if (err instanceof MediaValidationError) {
      return jsonError(err.status, err.code, err.message);
    }
    return jsonError(500, "INTERNAL_ERROR", "Gagal memproses berkas gambar.");
  }
}
