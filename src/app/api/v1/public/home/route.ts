import { jsonError, jsonOk } from "@/lib/http/responses";
import { getPublicHomeData } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicHomeData();
    return jsonOk(data);
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat data beranda.");
  }
}
