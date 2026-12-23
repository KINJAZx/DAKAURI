import { NextRequest } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { admin, inboxMessage, statusHistory } from "@/db/schema";
import { ANONYMIZED_PLACEHOLDER } from "@/jobs/anonymizeMessages";
import { requireAdminApi } from "@/lib/auth/session";
import { jsonError, jsonOk, parsePositiveInt } from "@/lib/http/responses";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi(req, { requireCsrf: false });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const messageId = parsePositiveInt(id);
  if (!messageId) {
    return jsonError(404, "MESSAGE_NOT_FOUND", "Pesan tidak ditemukan.");
  }

  const [msg] = await db
    .select()
    .from(inboxMessage)
    .where(eq(inboxMessage.messageId, messageId))
    .limit(1);

  if (!msg) {
    return jsonError(404, "MESSAGE_NOT_FOUND", "Pesan tidak ditemukan.");
  }

  const historyRows = await db
    .select({
      historyId: statusHistory.historyId,
      actorKind: statusHistory.actorKind,
      adminId: statusHistory.adminId,
      adminName: admin.name,
      oldStatus: statusHistory.oldStatus,
      newStatus: statusHistory.newStatus,
      note: statusHistory.note,
      timestamp: statusHistory.timestamp,
    })
    .from(statusHistory)
    .leftJoin(admin, eq(statusHistory.adminId, admin.adminId))
    .where(eq(statusHistory.messageId, messageId))
    .orderBy(asc(statusHistory.timestamp), asc(statusHistory.historyId));

  const now = new Date();
  const overdue = msg.status === "Anonymized" || msg.expiresAt <= now;

  return jsonOk({
    messageId: msg.messageId,
    fullName: overdue ? ANONYMIZED_PLACEHOLDER : msg.fullName,
    institution: overdue ? ANONYMIZED_PLACEHOLDER : msg.institution,
    email: overdue ? ANONYMIZED_PLACEHOLDER : msg.email,
    whatsappNumber: overdue
      ? msg.whatsappNumber !== null
        ? ANONYMIZED_PLACEHOLDER
        : null
      : msg.whatsappNumber,
    inquiryType: msg.inquiryType,
    body: overdue ? ANONYMIZED_PLACEHOLDER : msg.body,
    status: overdue ? "Anonymized" : msg.status,
    submittedAt: msg.submittedAt.toISOString(),
    expiresAt: msg.expiresAt.toISOString(),
    history: historyRows.map((h) => ({
      historyId: h.historyId,
      actorKind: h.actorKind,
      adminId: h.adminId,
      adminName: h.adminName,
      oldStatus: h.oldStatus,
      newStatus: h.newStatus,
      note: overdue ? null : h.note,
      timestamp: h.timestamp.toISOString(),
    })),
  });
}
