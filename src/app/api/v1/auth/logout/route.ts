import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminSession } from "@/db/schema";
import {
  buildClearSessionCookieOptions,
  requireAdminApi,
} from "@/lib/auth/session";
import { jsonNoContent } from "@/lib/http/responses";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi(req, { requireCsrf: true, touch: false });
  if (!guard.ok) return guard.response;

  await db
    .delete(adminSession)
    .where(eq(adminSession.sessionId, guard.session.sessionId));

  const res = jsonNoContent();
  res.cookies.set(buildClearSessionCookieOptions());
  return res;
}
