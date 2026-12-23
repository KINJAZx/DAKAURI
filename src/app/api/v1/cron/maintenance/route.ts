import { NextRequest } from "next/server";
import { runMaintenanceJob } from "@/jobs/anonymizeMessages";
import { getCronSecret } from "@/lib/env";
import { jsonError, jsonOk } from "@/lib/http/responses";
import { safeEqual } from "@/lib/security/crypto";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // Restricted strictly to scheduler credential (NEVER browser session cookies)
  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const expected = getCronSecret();

  if (!token || !safeEqual(token, expected)) {
    return jsonError(401, "UNAUTHORIZED_SCHEDULER", "Kredensial penjadwal tidak valid.");
  }

  try {
    const summary = await runMaintenanceJob();
    return jsonOk({
      ranAt: new Date().toISOString(),
      ...summary,
    });
  } catch {
    return jsonError(500, "INTERNAL_ERROR", "Pekerjaan pemeliharaan gagal dijalankan.");
  }
}
