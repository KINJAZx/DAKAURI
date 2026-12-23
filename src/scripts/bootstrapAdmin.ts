import "@/lib/loadEnv";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db, pgClient } from "@/db";
import { admin, passwordResetToken } from "@/db/schema";
import { recordCmsAudit, RESET_TOKEN_TTL_MS } from "@/lib/auth/session";
import { sendAccountActionLink } from "@/lib/email/mailer";
import { advisoryLockKey, generateOpaqueToken, sha256Hex } from "@/lib/security/crypto";
import { normalizeEmail } from "@/lib/security/sanitize";

/**
 * One-time operator bootstrap script (per architecture/06-operations.md):
 * Usage: npx tsx src/scripts/bootstrapAdmin.ts "Nama Ketua" "ketua@example.invalid"
 * Creates a single pending SuperAdmin invitation when no active account exists.
 */
async function main() {
  const [, , rawName, rawEmail] = process.argv;
  if (!rawName || !rawEmail) {
    console.error('Penggunaan: npx tsx src/scripts/bootstrapAdmin.ts "<Nama>" "<Email>"');
    process.exit(1);
  }
  const name = rawName.trim();
  const email = normalizeEmail(rawEmail);

  const result = await db.transaction(async (tx) => {
    const lockId = advisoryLockKey("admin", "bootstrap");
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${lockId})`);

    const existingAdmins = await tx.select().from(admin);
    const anyActivated = existingAdmins.some((a) => a.activatedAt !== null || a.isActive);
    if (anyActivated) {
      throw new Error(
        "Bootstrap dinonaktifkan karena sudah ada akun admin yang aktif di basis data."
      );
    }

    const now = new Date();
    let targetAdmin = existingAdmins[0];

    if (existingAdmins.length > 0) {
      if (targetAdmin.email !== email) {
        throw new Error(
          "Sudah ada akun bootstrap tertunda dengan email berbeda. Gunakan email yang sama untuk kirim ulang."
        );
      }
      // Invalidate old unused invite tokens
      await tx
        .update(passwordResetToken)
        .set({ usedAt: now })
        .where(
          and(
            eq(passwordResetToken.adminId, targetAdmin.adminId),
            eq(passwordResetToken.purpose, "Invite"),
            isNull(passwordResetToken.usedAt)
          )
        );
    } else {
      const [created] = await tx
        .insert(admin)
        .values({
          name,
          email,
          role: "SuperAdmin",
          isActive: false,
          invitedAt: now,
          passwordHash: null,
          activatedAt: null,
        })
        .returning();
      targetAdmin = created;
    }

    const rawToken = generateOpaqueToken(32);
    const tokenHash = sha256Hex(rawToken);
    const expiresAt = new Date(now.getTime() + RESET_TOKEN_TTL_MS);

    await tx.insert(passwordResetToken).values({
      adminId: targetAdmin.adminId,
      tokenHash,
      purpose: "Invite",
      expiresAt,
    });

    await recordCmsAudit(tx, {
      adminId: null,
      actorKind: "System",
      action: "bootstrap_superadmin_invite",
      entityType: "admin",
      entityId: targetAdmin.adminId,
    });

    return { targetAdmin, rawToken };
  });

  await sendAccountActionLink({
    to: result.targetAdmin.email,
    name: result.targetAdmin.name,
    purpose: "Invite",
    rawToken: result.rawToken,
  });

  console.log(
    `Bootstrap undangan SuperAdmin berhasil dibuat untuk ${result.targetAdmin.email} (ID ${result.targetAdmin.adminId}).`
  );
}

main()
  .catch((err) => {
    console.error("Bootstrap gagal:", err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await pgClient.end();
  });
