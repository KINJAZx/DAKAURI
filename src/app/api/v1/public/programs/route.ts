import { NextRequest } from "next/server";
import { jsonError, jsonOk, parsePositiveInt } from "@/lib/http/responses";
import { getPublicProgramsData } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set(["Planned", "In Progress", "Completed"]);

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const filters: {
      divisionId?: number;
      year?: number;
      status?: "Planned" | "In Progress" | "Completed";
      isFeatured?: boolean;
    } = {};

    const divParam = sp.get("divisionId");
    if (divParam !== null && divParam !== "") {
      const parsed = parsePositiveInt(divParam);
      if (parsed === null) {
        return jsonError(400, "INVALID_QUERY_PARAM", "Parameter divisionId tidak valid.");
      }
      filters.divisionId = parsed;
    }

    const yearParam = sp.get("year");
    if (yearParam !== null && yearParam !== "") {
      const parsed = parsePositiveInt(yearParam);
      if (parsed === null || parsed < 2000 || parsed > 2100) {
        return jsonError(400, "INVALID_QUERY_PARAM", "Parameter year tidak valid.");
      }
      filters.year = parsed;
    }

    const statusParam = sp.get("status");
    if (statusParam !== null && statusParam !== "") {
      if (!ALLOWED_STATUSES.has(statusParam)) {
        return jsonError(400, "INVALID_QUERY_PARAM", "Parameter status program tidak valid.");
      }
      filters.status = statusParam as "Planned" | "In Progress" | "Completed";
    }

    const featuredParam = sp.get("isFeatured");
    if (featuredParam !== null && featuredParam !== "") {
      if (featuredParam !== "true" && featuredParam !== "false") {
        return jsonError(400, "INVALID_QUERY_PARAM", "Parameter isFeatured harus true atau false.");
      }
      filters.isFeatured = featuredParam === "true";
    }

    const data = await getPublicProgramsData(filters);
    return jsonOk(data);
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Gagal memuat daftar program.");
  }
}
