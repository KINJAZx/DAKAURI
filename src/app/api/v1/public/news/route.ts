import { NextRequest } from "next/server";
import { jsonError, jsonOk } from "@/lib/http/responses";
import { getPublicNewsData } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const pageRaw = req.nextUrl.searchParams.get("page");
    let page = 1;
    if (pageRaw !== null && pageRaw !== "") {
      if (!/^-?\d+$/.test(pageRaw.trim())) {
        return jsonError(400, "INVALID_QUERY_PARAM", "Parameter page harus berupa bilangan bulat.");
      }
      const parsed = Number(pageRaw.trim());
      page = parsed >= 1 ? parsed : 1;
    }

    const data = await getPublicNewsData(page);
    return jsonOk(data);
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat daftar berita.");
  }
}
