import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { ZodError } from "zod";
import { db } from "@/db";
import { inboxMessage, statusHistory } from "@/db/schema";
import { recordCmsAudit, requireAdminApi } from "@/lib/auth/session";
import { jsonError, jsonOk, parsePositiveInt, zodToFieldErrors } from "@/lib/http/responses";
import { stripHtmlToText } from "@/lib/security/sanitize";
import { updateMessageStatusSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

// SRS Figure 3.12 permitted manual transitions
const ALLOWED_TRANSITIONS: Record<string, Set<string>> = {
  New: new Set(["In Progress"]),
  "In Progress": new Set(["Resolved"]),
  Resolved: new Set(["In Progress"]),
};

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi(req, { requireCsrf: true });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const messageId = parsePositiveInt(id);
  if (!messageId) {
    return jsonError(404, "MESSAGE_NOT_FOUND", "Pesan tidak ditemukan.");
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "Format JSON tidak valid.");
  }

  let parsed;
  try {
    parsed = updateMessageStatusSchema.parse(raw);
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(400, "VALIDATION_ERROR", "Permintaan perubahan status tidak valid.", zodToFieldErrors(err));
    }
    return jsonError(400, "VALIDATION_ERROR", "Input tidak valid.");
  }

  const now = new Date();
  const cleanNote = parsed.note ? stripHtmlToText(parsed.note) : null;

  const result = await db.transaction(async (tx) => {
    const [msg] = await tx
      .select()
      .from(inboxMessage)
      .where(eq(inboxMessage.messageId, messageId))
      .for("update");

    if (!msg) {
      return { kind: "not_found" as const };
    }
    if (msg.status === "Anonymized" || msg.expiresAt <= now) {
      return { kind: "anonymized" as const };
    }
    if (msg.status !== parsed.expectedStatus) {
      return { kind: "stale" as const, actual: msg.status };
    }
    if (msg.status === parsed.status || !ALLOWED_TRANSITIONS[msg.status]?.has(parsed.status)) {
      return { kind: "invalid_transition" as const };
    }

    await tx
      .update(inboxMessage)
      .set({ status: parsed.status })
      .where(eq(inboxMessage.messageId, messageId));

    const [hist] = await tx
      .insert(statusHistory)
      .values({
        messageId,
        actorKind: "Admin",
        adminId: guard.session.admin.adminId,
        oldStatus: msg.status,
        newStatus: parsed.status,
        note: cleanNote,
        timestamp: now,
      })
      .returning({ historyId: statusHistory.historyId });

    await recordCmsAudit(tx, {
      adminId: guard.session.admin.adminId,
      action: "update_inbox_status",
      entityType: "inbox_message",
      entityId: messageId,
    });

    return { kind: "ok" as const, historyId: hist.historyId, status: parsed.status };
  });

  if (result.kind === "not_found") {
    return jsonError(404, "MESSAGE_NOT_FOUND", "Pesan tidak ditemukan.");
  }
  if (result.kind === "anonymized") {
    return jsonError(
      409,
      "MESSAGE_ANONYMIZED",
      "Pesan yang telah dianonimkan atau melewati batas retensi 12 bulan tidak dapat diubah."
    );
  }
  if (result.kind === "stale") {
    return jsonError(
      409,
      "STALE_STATUS",
      `Status pesan saat ini adalah ${result.actual}. Muat ulang halaman sebelum memperbarui.`
    );
  }
  if (result.kind === "invalid_transition") {
    return jsonError(
      409,
      "INVALID_STATUS_TRANSITION",
      "Transisi status tidak diizinkan. Gunakan alur Baru -> Diproses -> Selesai (atau Buka Kembali ke Diproses)."
    );
  }

  return jsonOk({
    messageId,
    status: result.status,
    historyId: result.historyId,
  });
}
