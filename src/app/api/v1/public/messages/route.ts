import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { ZodError } from "zod";
import { db } from "@/db";
import { getPgErrorCode, PG_UNIQUE_VIOLATION } from "@/db/errors";
import { inboxMessage, siteSettings, statusHistory } from "@/db/schema";
import { computeInboxExpiresAt } from "@/jobs/anonymizeMessages";
import { notifyInboxSubmission } from "@/lib/email/mailer";
import {
  getRateLimitSubject,
  jsonCreated,
  jsonError,
  zodToFieldErrors,
} from "@/lib/http/responses";
import { hashSubmissionKey, sha256Hex } from "@/lib/security/crypto";
import { checkRollingRateLimit, RateLimitStorageError } from "@/lib/security/rateLimit";
import { stripHtmlToText } from "@/lib/security/sanitize";
import { publicMessageSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

const ONE_HOUR_MS = 60 * 60 * 1000;
const MAX_SUBMISSIONS_PER_HOUR = 5;

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "Format permintaan JSON tidak valid.");
  }

  let parsed;
  try {
    parsed = publicMessageSchema.parse(raw);
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(
        400,
        "VALIDATION_ERROR",
        "Periksa kembali isian formulir Anda.",
        zodToFieldErrors(err)
      );
    }
    return jsonError(400, "VALIDATION_ERROR", "Input tidak valid.");
  }

  // Honeypot anti-spam: reject silently with generic 400 before DB write or mail
  if (parsed.website && parsed.website.trim().length > 0) {
    return jsonError(400, "VALIDATION_ERROR", "Permintaan tidak dapat diproses.");
  }

  const rawKey = req.headers.get("idempotency-key")?.trim();
  if (!rawKey || rawKey.length < 8 || rawKey.length > 128) {
    return jsonError(
      400,
      "VALIDATION_ERROR",
      "Header Idempotency-Key wajib disertakan (8 sampai 128 karakter)."
    );
  }

  const sanitized = {
    fullName: stripHtmlToText(parsed.fullName),
    institution: stripHtmlToText(parsed.institution),
    email: parsed.email,
    whatsappNumber: parsed.whatsappNumber ? stripHtmlToText(parsed.whatsappNumber) : null,
    inquiryType: parsed.inquiryType,
    body: stripHtmlToText(parsed.body),
    dataConsent: true as const,
  };

  if (!sanitized.fullName || !sanitized.institution || !sanitized.body) {
    return jsonError(400, "VALIDATION_ERROR", "Isian tidak boleh kosong setelah sanitasi.");
  }

  const submissionKeyHash = hashSubmissionKey(rawKey);
  const payloadHash = sha256Hex(JSON.stringify(sanitized));
  const { subjectIp, limit, identified } = getRateLimitSubject(req, MAX_SUBMISSIONS_PER_HOUR);
  const now = new Date();

  let outcome:
    | { kind: "created"; messageId: number; inquiryType: string }
    | { kind: "replayed"; messageId: number }
    | { kind: "conflict" }
    | { kind: "rate_limited"; retryAfterSeconds: number };

  try {
    outcome = await db.transaction(async (tx) => {
      // Check idempotent replay first
      const [existing] = await tx
        .select({
          messageId: inboxMessage.messageId,
          payloadHash: inboxMessage.payloadHash,
          status: inboxMessage.status,
          expiresAt: inboxMessage.expiresAt,
        })
        .from(inboxMessage)
        .where(eq(inboxMessage.submissionKeyHash, submissionKeyHash))
        .limit(1);

      if (existing) {
        if (
          existing.status === "Anonymized" ||
          existing.expiresAt <= now ||
          existing.payloadHash !== payloadHash
        ) {
          return { kind: "conflict" as const };
        }
        return { kind: "replayed" as const, messageId: existing.messageId };
      }

      // Check and reserve rolling 1-hour IP rate limit atomically inside same transaction
      const rl = await checkRollingRateLimit({
        scope: "public_messages",
        subjectIp,
        limit,
        windowMs: ONE_HOUR_MS,
        now,
        consume: true,
        tx,
      });

      if (!rl.allowed) {
        return { kind: "rate_limited" as const, retryAfterSeconds: rl.retryAfterSeconds };
      }

      const [inserted] = await tx
        .insert(inboxMessage)
        .values({
          fullName: sanitized.fullName,
          institution: sanitized.institution,
          email: sanitized.email,
          whatsappNumber: sanitized.whatsappNumber,
          inquiryType: sanitized.inquiryType,
          body: sanitized.body,
          dataConsent: true,
          submissionKeyHash,
          payloadHash,
          submittedAt: now,
          expiresAt: computeInboxExpiresAt(now),
          status: "New",
        })
        .returning({ messageId: inboxMessage.messageId, inquiryType: inboxMessage.inquiryType });

      await tx.insert(statusHistory).values({
        messageId: inserted.messageId,
        actorKind: "System",
        adminId: null,
        oldStatus: "New",
        newStatus: "New",
        note: null,
        timestamp: now,
      });

      return {
        kind: "created" as const,
        messageId: inserted.messageId,
        inquiryType: inserted.inquiryType,
      };
    });
  } catch (err) {
    if (err instanceof RateLimitStorageError) {
      return jsonError(
        503,
        "SERVICE_UNAVAILABLE",
        "Layanan pembatas laju sementara tidak tersedia. Data Anda tetap aman di formulir, silakan coba lagi."
      );
    }
    if (getPgErrorCode(err) === PG_UNIQUE_VIOLATION) {
      // Concurrent replay race: look up committed row
      const [existing] = await db
        .select({
          messageId: inboxMessage.messageId,
          payloadHash: inboxMessage.payloadHash,
          status: inboxMessage.status,
          expiresAt: inboxMessage.expiresAt,
        })
        .from(inboxMessage)
        .where(eq(inboxMessage.submissionKeyHash, submissionKeyHash))
        .limit(1);
      if (
        existing &&
        existing.status !== "Anonymized" &&
        existing.expiresAt > now &&
        existing.payloadHash === payloadHash
      ) {
        return jsonCreated({
          confirmationId: `DKR-${String(existing.messageId).padStart(6, "0")}`,
          messageId: existing.messageId,
        });
      }
      return jsonError(
        409,
        "IDEMPOTENCY_CONFLICT",
        "Kunci pengiriman sudah dipakai dengan data berbeda atau telah kedaluwarsa."
      );
    }
    return jsonError(
      500,
      "INTERNAL_ERROR",
      "Gagal menyimpan pesan. Isian Anda tidak dihapus, silakan coba kembali."
    );
  }

  if (outcome.kind === "conflict") {
    return jsonError(
      409,
      "IDEMPOTENCY_CONFLICT",
      "Kunci pengiriman tidak cocok atau sudah kedaluwarsa. Mulai pengiriman baru."
    );
  }

  if (outcome.kind === "rate_limited") {
    return jsonError(
      429,
      "RATE_LIMIT_EXCEEDED",
      identified
        ? `Batas ${MAX_SUBMISSIONS_PER_HOUR} pengiriman per jam dari alamat jaringan Anda telah tercapai. Silakan coba lagi nanti.`
        : "Formulir sedang menerima terlalu banyak pesan. Silakan coba lagi nanti.",
      undefined,
      { "Retry-After": String(outcome.retryAfterSeconds) }
    );
  }

  const confirmationId = `DKR-${String(outcome.messageId).padStart(6, "0")}`;

  if (outcome.kind === "replayed") {
    // Identical replay returns exact same 201 without sending duplicate mail
    return jsonCreated({ confirmationId, messageId: outcome.messageId });
  }

  // Non-blocking INT-01 notification AFTER PostgreSQL commit
  try {
    const [settings] = await db
      .select({ officialEmail: siteSettings.officialEmail })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);

    const recipient =
      settings?.officialEmail ??
      process.env.MAIL_INBOX_RECIPIENT ??
      "inbox@dakauri.example.invalid";

    await notifyInboxSubmission({
      recipient,
      messageId: outcome.messageId,
      inquiryType: outcome.inquiryType,
    });
  } catch {
    console.error(
      JSON.stringify({
        event: "inbox_notification_failed",
        route: "/api/v1/public/messages",
        messageId: outcome.messageId,
        timestamp: new Date().toISOString(),
      })
    );
  }

  return jsonCreated({ confirmationId, messageId: outcome.messageId });
}
