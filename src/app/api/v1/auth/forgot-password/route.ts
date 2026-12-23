import { NextRequest } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { ZodError } from "zod";
import { db } from "@/db";
import { admin, passwordResetToken } from "@/db/schema";
import { RESET_TOKEN_TTL_MS } from "@/lib/auth/session";
import { sendAccountActionLink } from "@/lib/email/mailer";
import {
  getRateLimitSubject,
  jsonError,
  jsonOk,
  verifyTrustedOrigin,
  zodToFieldErrors,
} from "@/lib/http/responses";
import { generateOpaqueToken, sha256Hex } from "@/lib/security/crypto";
import { checkRollingRateLimit, RateLimitStorageError } from "@/lib/security/rateLimit";
import { forgotPasswordSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

const GENERIC_ACCEPTED_RESPONSE = {
  message:
    "Jika alamat email terdaftar dan aktif, tautan pemulihan kata sandi (berlaku 60 menit) telah dikirim. Periksa kotak masuk atau coba lagi nanti.",
};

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
    parsed = forgotPasswordSchema.parse(raw);
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(400, "VALIDATION_ERROR", "Alamat email tidak valid.", zodToFieldErrors(err));
    }
    return jsonError(400, "VALIDATION_ERROR", "Alamat email tidak valid.");
  }

  const now = new Date();
  const { subjectIp, limit } = getRateLimitSubject(req, 5);

  try {
    const rl = await checkRollingRateLimit({
      scope: "auth_forgot_password",
      subjectIp,
      limit,
      windowMs: 60 * 60 * 1000,
      now,
      consume: true,
    });
    if (!rl.allowed) {
      return jsonError(
        429,
        "RATE_LIMIT_EXCEEDED",
        "Terlalu banyak permintaan pemulihan kata sandi. Silakan coba lagi nanti.",
        undefined,
        { "Retry-After": String(rl.retryAfterSeconds) }
      );
    }
  } catch (err) {
    if (err instanceof RateLimitStorageError) {
      return jsonError(503, "SERVICE_UNAVAILABLE", "Layanan sementara tidak tersedia.");
    }
  }

  const tokenResult = await db.transaction(async (tx) => {
    const [acct] = await tx
      .select()
      .from(admin)
      .where(eq(admin.email, parsed.email))
      .for("update");

    if (!acct || !acct.isActive || !acct.activatedAt) {
      return null;
    }

    // Invalidate previous unused reset tokens
    await tx
      .update(passwordResetToken)
      .set({ usedAt: now })
      .where(
        and(
          eq(passwordResetToken.adminId, acct.adminId),
          eq(passwordResetToken.purpose, "Reset"),
          isNull(passwordResetToken.usedAt)
        )
      );

    const rawToken = generateOpaqueToken(32);
    await tx.insert(passwordResetToken).values({
      adminId: acct.adminId,
      tokenHash: sha256Hex(rawToken),
      purpose: "Reset",
      expiresAt: new Date(now.getTime() + RESET_TOKEN_TTL_MS),
    });

    return { email: acct.email, name: acct.name, rawToken };
  });

  if (tokenResult) {
    try {
      await sendAccountActionLink({
        to: tokenResult.email,
        name: tokenResult.name,
        purpose: "Reset",
        rawToken: tokenResult.rawToken,
      });
    } catch {
      console.error(
        JSON.stringify({
          event: "forgot_password_mail_failed",
          route: "/api/v1/auth/forgot-password",
          timestamp: new Date().toISOString(),
        })
      );
    }
  }

  // Always return generic 202 for both known and unknown accounts
  return jsonOk(GENERIC_ACCEPTED_RESPONSE, 202);
}
