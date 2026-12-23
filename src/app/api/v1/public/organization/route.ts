import { NextRequest } from "next/server";
import { jsonError, jsonOk, parsePositiveInt } from "@/lib/http/responses";
import { getPublicOrganizationData } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const periodParam = req.nextUrl.searchParams.get("periodId");
    let periodId: number | null = null;
    if (periodParam !== null && periodParam !== "") {
      const parsed = parsePositiveInt(periodParam);
      if (parsed === null) {
        return jsonError(400, "INVALID_QUERY_PARAM", "Parameter periodId harus berupa bilangan bulat positif.");
      }
      periodId = parsed;
    }

    const res = await getPublicOrganizationData(periodId);
    if (res.notFoundPeriod) {
      return jsonError(404, "PERIOD_NOT_FOUND", "Periode kepengurusan yang diminta tidak ditemukan.");
    }
    return jsonOk(res.data);
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat data organisasi.");
  }
}
