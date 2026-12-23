import { NextRequest } from "next/server";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { inboxMessage } from "@/db/schema";
import { ANONYMIZED_PLACEHOLDER } from "@/jobs/anonymizeMessages";
import { requireAdminApi } from "@/lib/auth/session";
import { jsonError, jsonOk } from "@/lib/http/responses";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set(["New", "In Progress", "Resolved", "Anonymized"]);
const ALLOWED_TYPES = new Set([
  "Sponsorship",
  "CSR",
  "Collaboration",
  "Media",
  "Feedback",
  "Other",
]);

export async function GET(req: NextRequest) {
  const guard = await requireAdminApi(req, { requireCsrf: false });
  if (!guard.ok) return guard.response;

  const sp = req.nextUrl.searchParams;
  const statusParam = sp.get("status");
  const typeParam = sp.get("inquiryType");

  if (statusParam && !ALLOWED_STATUSES.has(statusParam)) {
    return jsonError(400, "INVALID_QUERY_PARAM", "Filter status pesan tidak valid.");
  }
  if (typeParam && !ALLOWED_TYPES.has(typeParam)) {
    return jsonError(400, "INVALID_QUERY_PARAM", "Filter jenis keperluan tidak valid.");
  }

  const now = new Date();
  const conditions = [];
  if (statusParam) {
    conditions.push(
      eq(inboxMessage.status, statusParam as "New" | "In Progress" | "Resolved" | "Anonymized")
    );
  }
  if (typeParam) {
    conditions.push(
      eq(
        inboxMessage.inquiryType,
        typeParam as "Sponsorship" | "CSR" | "Collaboration" | "Media" | "Feedback" | "Other"
      )
    );
  }

  const [rows, countRows] = await Promise.all([
    db
      .select()
      .from(inboxMessage)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(inboxMessage.submittedAt), desc(inboxMessage.messageId)),
    db
      .select({
        status: inboxMessage.status,
        count: sql<number>`count(*)::int`,
      })
      .from(inboxMessage)
      .where(
        typeParam
          ? eq(
              inboxMessage.inquiryType,
              typeParam as "Sponsorship" | "CSR" | "Collaboration" | "Media" | "Feedback" | "Other"
            )
          : undefined
      )
      .groupBy(inboxMessage.status),
  ]);

  const counts = { New: 0, "In Progress": 0, Resolved: 0, Anonymized: 0 };
  for (const c of countRows) {
    counts[c.status] = c.count;
  }

  // Mask overdue personal fields immediately on read (NFR-06)
  const items = rows.map((r) => {
    const overdue = r.status === "Anonymized" || r.expiresAt <= now;
    return {
      messageId: r.messageId,
      fullName: overdue ? ANONYMIZED_PLACEHOLDER : r.fullName,
      institution: overdue ? ANONYMIZED_PLACEHOLDER : r.institution,
      email: overdue ? ANONYMIZED_PLACEHOLDER : r.email,
      inquiryType: r.inquiryType,
      status: overdue ? "Anonymized" : r.status,
      submittedAt: r.submittedAt.toISOString(),
      expiresAt: r.expiresAt.toISOString(),
    };
  });

  return jsonOk({ items, counts });
}
