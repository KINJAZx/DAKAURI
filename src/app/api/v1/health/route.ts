import { sql } from "drizzle-orm";
import { db } from "@/db";
import { jsonError, jsonOk } from "@/lib/http/responses";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`SELECT 1`);
    return jsonOk({ status: "ok", timestamp: new Date().toISOString() });
  } catch {
    return jsonError(503, "SERVICE_UNAVAILABLE", "Basis data sedang tidak dapat dijangkau.");
  }
}
