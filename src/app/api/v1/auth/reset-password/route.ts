import { NextRequest } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { ZodError } from "zod";
import { db } from "@/db";
import { admin, adminSession, passwordResetToken } from "@/db/schema";
import { buildClearSessionCookieOptions, recordCmsAudit } from "@/lib/auth/session";
import {
  jsonError,
  jsonOk,
  verifyTrustedOrigin,
  zodToFieldErrors,
} from "@/lib/http/responses";
import { hashPassword, sha256Hex } from "@/lib/security/crypto";
import { resetPasswordSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!verifyTrustedOrigin(req)) {
    return jsonError(403, "CSRF_FAILED", "Asal permintaan tidak dipercaya.");
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "Format permintaan JSON tidak valid.");
  }

  let parsed;
  try {
    parsed = resetPasswordSchema.parse(raw);
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(
        400,
        "VALIDATION_ERROR",
        "Kata sandi baru minimal 10 karakter dan parameter harus lengkap.",
        zodToFieldErrors(err)
      );
    }
    return jsonError(400, "VALIDATION_ERROR", "Input tidak valid.");
  }

  const now = new Date();
  const tokenHash = sha256Hex(parsed.token);
  const newHash = await hashPassword(parsed.newPassword);

  const outcome = await db.transaction(async (tx) => {
    const [tok] = await tx
      .select()
      .from(passwordResetToken)
      .where(eq(passwordResetToken.tokenHash, tokenHash))
      .for("update");

    // Reject missing, wrong purpose, already used, or expired (>= expiresAt)
    if (!tok || tok.purpose !== parsed.purpose || tok.usedAt !== null || tok.expiresAt <= now) {
      return { ok: false as const };
    }

    const [acct] = await tx
      .select()
      .from(admin)
      .where(eq(admin.adminId, tok.adminId))
      .for("update");

    if (!acct) return { ok: false as const };

    if (parsed.purpose === "Invite") {
      // Disabled accounts with prior activation cannot accept invitations
      if (acct.activatedAt !== null || acct.isActive) {
        return { ok: false as const };
      }
      await tx
        .update(admin)
        .set({
          passwordHash: newHash,
          isActive: true,
          activatedAt: now,
          failedAttempts: 0,
          lockedUntil: null,
          updatedAt: now,
        })
        .where(eq(admin.adminId, acct.adminId));
    } else {
      // Reset purpose requires an already active account
      if (!acct.isActive || acct.activatedAt === null) {
        return { ok: false as const };
      }
      await tx
        .update(admin)
        .set({
          passwordHash: newHash,
          failedAttempts: 0,
          lockedUntil: null,
          updatedAt: now,
        })
        .where(eq(admin.adminId, acct.adminId));
    }

    // Consume this token & invalidate all other unused tokens for this admin
    await tx
      .update(passwordResetToken)
      .set({ usedAt: now })
      .where(and(eq(passwordResetToken.adminId, acct.adminId), isNull(passwordResetToken.usedAt)));

    // Revoke all existing sessions so the officer performs a fresh login
    await tx.delete(adminSession).where(eq(adminSession.adminId, acct.adminId));

    await recordCmsAudit(tx, {
      adminId: acct.adminId,
      action: parsed.purpose === "Invite" ? "activate_invite" : "reset_password",
      entityType: "admin",
      entityId: acct.adminId,
    });

    return { ok: true as const };
  });

  if (!outcome.ok) {
    return jsonError(
      400,
      "INVALID_RESET_TOKEN",
      "Tautan tidak valid, salah tujuan, sudah digunakan, atau telah kedaluwarsa (60 menit)."
    );
  }

  const res = jsonOk({
    message:
      parsed.purpose === "Invite"
        ? "Akun berhasil diaktifkan. Silakan masuk dengan kata sandi baru Anda."
        : "Kata sandi berhasil diperbarui. Silakan masuk kembali.",
  });
  res.cookies.set(buildClearSessionCookieOptions());
  return res;
}
