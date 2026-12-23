import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { ZodError } from "zod";
import { db } from "@/db";
import { inboxMessage, statusHistory } from "@/db/schema";
import { recordCmsAudit, requireAdminApi } from "@/lib/auth/session";
import { jsonCreated, jsonError, parsePositiveInt, zodToFieldErrors } from "@/lib/http/responses";
import { stripHtmlToText } from "@/lib/security/sanitize";
import { addMessageNoteSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function POST(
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
    parsed = addMessageNoteSchema.parse(raw);
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(400, "VALIDATION_ERROR", "Catatan tidak boleh kosong.", zodToFieldErrors(err));
    }
    return jsonError(400, "VALIDATION_ERROR", "Catatan tidak valid.");
  }

  const cleanNote = stripHtmlToText(parsed.note);
  if (!cleanNote) {
    return jsonError(400, "VALIDATION_ERROR", "Catatan tidak boleh kosong.");
  }

  const now = new Date();
  const result = await db.transaction(async (tx) => {
    const [msg] = await tx
      .select()
      .from(inboxMessage)
      .where(eq(inboxMessage.messageId, messageId))
      .for("update");

    if (!msg) return { kind: "not_found" as const };
    if (msg.status === "Anonymized" || msg.expiresAt <= now) {
      return { kind: "anonymized" as const };
    }

    const [hist] = await tx
      .insert(statusHistory)
      .values({
        messageId,
        actorKind: "Admin",
        adminId: guard.session.admin.adminId,
        oldStatus: msg.status,
        newStatus: msg.status,
        note: cleanNote,
        timestamp: now,
      })
      .returning();

    await recordCmsAudit(tx, {
      adminId: guard.session.admin.adminId,
      action: "add_inbox_note",
      entityType: "inbox_message",
      entityId: messageId,
    });

    return { kind: "ok" as const, hist };
  });

  if (result.kind === "not_found") {
    return jsonError(404, "MESSAGE_NOT_FOUND", "Pesan tidak ditemukan.");
  }
  if (result.kind === "anonymized") {
    return jsonError(
      409,
      "MESSAGE_ANONYMIZED",
      "Tidak dapat menambah catatan pada pesan yang sudah dianonimkan."
    );
  }

  return jsonCreated({
    historyId: result.hist.historyId,
    messageId,
    oldStatus: result.hist.oldStatus,
    newStatus: result.hist.newStatus,
    note: result.hist.note,
    timestamp: result.hist.timestamp.toISOString(),
  });
}
