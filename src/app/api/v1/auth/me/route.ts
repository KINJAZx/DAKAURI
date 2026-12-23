import { NextRequest } from "next/server";
import { resolveAdminSession } from "@/lib/auth/session";
import { jsonError, jsonOk } from "@/lib/http/responses";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  // Per 05-http-and-access.md: GET /auth/me NEVER extends idle expiry
  const session = await resolveAdminSession({ req, touch: false });
  if (!session) {
    return jsonError(401, "SESSION_EXPIRED", "Sesi tidak aktif atau telah kedaluwarsa.");
  }
  return jsonOk({
    admin: session.admin,
    csrfToken: session.csrfToken,
    expiresAt: session.expiresAt.toISOString(),
  });
}
