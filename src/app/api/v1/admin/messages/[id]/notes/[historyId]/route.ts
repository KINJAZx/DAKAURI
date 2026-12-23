import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { statusHistory } from "@/db/schema";
import { recordCmsAudit, requireAdminApi } from "@/lib/auth/session";
import { jsonError, jsonNoContent, parsePositiveInt } from "@/lib/http/responses";

export const dynamic = "force-dynamic";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string; historyId: string }> }
) {
  const guard = await requireAdminApi(req, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  const { id, historyId } = await context.params;
  const msgId = parsePositiveInt(id);
  const histId = parsePositiveInt(historyId);
  if (!msgId || !histId) {
    return jsonError(404, "NOT_FOUND", "Riwayat catatan tidak ditemukan.");
  }

  const found = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(statusHistory)
      .where(and(eq(statusHistory.messageId, msgId), eq(statusHistory.historyId, histId)))
      .for("update");

    if (!existing) return false;

    // Permanent redaction of note text while preserving immutable event metadata
    await tx
      .update(statusHistory)
      .set({ note: null })
      .where(eq(statusHistory.historyId, histId));

    await recordCmsAudit(tx, {
      adminId: guard.session.admin.adminId,
      action: "redact_inbox_note",
      entityType: "status_history",
      entityId: histId,
    });

    return true;
  });

  if (!found) {
    return jsonError(404, "NOT_FOUND", "Riwayat catatan tidak ditemukan.");
  }

  return jsonNoContent();
}
