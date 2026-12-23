import { jsonError, jsonOk } from "@/lib/http/responses";
import { getPublicAlbumsData } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getPublicAlbumsData();
    return jsonOk({ items });
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat daftar album dokumentasi.");
  }
}
