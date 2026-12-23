import { jsonError, jsonOk } from "@/lib/http/responses";
import { getPublicSettingsData } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicSettingsData();
    return jsonOk(data);
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat pengaturan situs.");
  }
}
