import { NextRequest } from "next/server";
import { jsonError, jsonOk } from "@/lib/http/responses";
import { getPublicAgendasData } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const raw = req.nextUrl.searchParams.get("archived");
    let archived = false;
    if (raw !== null && raw !== "") {
      if (raw !== "true" && raw !== "false") {
        return jsonError(400, "INVALID_QUERY_PARAM", "Parameter archived harus true atau false.");
      }
      archived = raw === "true";
    }
    const data = await getPublicAgendasData(archived);
    return jsonOk(data);
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat daftar agenda.");
  }
}
