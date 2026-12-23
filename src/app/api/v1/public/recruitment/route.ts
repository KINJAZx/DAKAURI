import { jsonError, jsonOk } from "@/lib/http/responses";
import { getPublicRecruitmentData } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicRecruitmentData();
    return jsonOk(data);
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat informasi rekrutmen.");
  }
}
