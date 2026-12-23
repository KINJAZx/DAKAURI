import { and, eq, lte, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  adminSession,
  inboxMessage,
  mediaAsset,
  passwordResetToken,
  rateLimitBucket,
  statusHistory,
} from "@/db/schema";
import { deletePrivateStorageFile } from "@/lib/media/pipeline";
import { recordCmsAudit } from "@/lib/auth/session";

export const ANONYMIZED_PLACEHOLDER = "[ANONYMIZED]";

export interface MaintenanceSummary {
  anonymizedMessages: number;
  missedDeadlines: number;
  purgedSessions: number;
  purgedResetTokens: number;
  purgedRateBuckets: number;
  purgedPendingAssets: number;
}

/**
 * Adds exactly 12 calendar months in UTC to a timestamp (e.g., 2026-01-15 -> 2027-01-15).
 */
export function computeInboxExpiresAt(submittedAt: Date): Date {
  const expires = new Date(submittedAt.getTime());
  expires.setUTCFullYear(expires.getUTCFullYear() + 1);
  return expires;
}

/**
 * Runs hourly maintenance:
 * 1. Anonymizes inbox_message rows due through `now + lookaheadMs` (1h default per 06-operations.md),
 *    clearing all personal fields + history notes and writing one System audit transition.
 * 2. Purges expired sessions, expired reset tokens, old rate limit buckets, and abandoned pending media.
 */
export async function runMaintenanceJob(options?: {
  now?: Date;
  lookaheadMs?: number;
}): Promise<MaintenanceSummary> {
  const now = options?.now ?? new Date();
  const lookaheadMs = options?.lookaheadMs ?? 60 * 60 * 1000;
  const dueCutoff = new Date(now.getTime() + lookaheadMs);

  const summary: MaintenanceSummary = {
    anonymizedMessages: 0,
    missedDeadlines: 0,
    purgedSessions: 0,
    purgedResetTokens: 0,
    purgedRateBuckets: 0,
    purgedPendingAssets: 0,
  };

  // 1. Anonymize due inbox messages one-by-one under row lock for safe concurrent execution
  const candidates = await db
    .select({ messageId: inboxMessage.messageId })
    .from(inboxMessage)
    .where(
      and(
        ne(inboxMessage.status, "Anonymized"),
        lte(inboxMessage.expiresAt, dueCutoff)
      )
    );

  for (const c of candidates) {
    await db.transaction(async (tx) => {
      const [msg] = await tx
        .select()
        .from(inboxMessage)
        .where(eq(inboxMessage.messageId, c.messageId))
        .for("update");

      if (!msg || msg.status === "Anonymized" || msg.expiresAt > dueCutoff) {
        return;
      }

      if (msg.expiresAt < now) {
        summary.missedDeadlines += 1;
      }

      const previousStatus = msg.status;

      await tx
        .update(inboxMessage)
        .set({
          fullName: ANONYMIZED_PLACEHOLDER,
          institution: ANONYMIZED_PLACEHOLDER,
          email: ANONYMIZED_PLACEHOLDER,
          whatsappNumber: msg.whatsappNumber !== null ? ANONYMIZED_PLACEHOLDER : null,
          body: ANONYMIZED_PLACEHOLDER,
          status: "Anonymized",
        })
        .where(eq(inboxMessage.messageId, msg.messageId));

      // Clear all prior note texts for this message while retaining immutable audit metadata
      await tx
        .update(statusHistory)
        .set({ note: null })
        .where(eq(statusHistory.messageId, msg.messageId));

      // Append exactly one terminal System transition event
      await tx.insert(statusHistory).values({
        messageId: msg.messageId,
        actorKind: "System",
        adminId: null,
        oldStatus: previousStatus,
        newStatus: "Anonymized",
        note: null,
        timestamp: now,
      });

      await recordCmsAudit(tx, {
        adminId: null,
        actorKind: "System",
        action: "anonymize_inbox_message",
        entityType: "inbox_message",
        entityId: msg.messageId,
      });

      summary.anonymizedMessages += 1;
    });
  }

  // 2. Purge expired sessions
  const deletedSessions = await db
    .delete(adminSession)
    .where(lte(adminSession.expiresAt, now))
    .returning({ id: adminSession.sessionId });
  summary.purgedSessions = deletedSessions.length;

  // 3. Purge expired recovery/invite tokens
  const deletedTokens = await db
    .delete(passwordResetToken)
    .where(lte(passwordResetToken.expiresAt, now))
    .returning({ id: passwordResetToken.tokenId });
  summary.purgedResetTokens = deletedTokens.length;

  // 4. Purge old rate-limit buckets (> 2 hours old)
  const rlCutoff = new Date(now.getTime() - 2 * 60 * 60 * 1000);
  const deletedBuckets = await db
    .delete(rateLimitBucket)
    .where(lte(rateLimitBucket.windowStart, rlCutoff))
    .returning({ scope: rateLimitBucket.scope });
  summary.purgedRateBuckets = deletedBuckets.length;

  // 5. Purge abandoned Pending media assets past grantExpiresAt
  const abandonedAssets = await db
    .delete(mediaAsset)
    .where(
      and(
        eq(mediaAsset.state, "Pending"),
        lte(mediaAsset.grantExpiresAt, now)
      )
    )
    .returning({ storageKey: mediaAsset.storageKey });
  for (const a of abandonedAssets) {
    await deletePrivateStorageFile(a.storageKey);
  }
  summary.purgedPendingAssets = abandonedAssets.length;

  return summary;
}
