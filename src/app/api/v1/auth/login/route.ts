import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { ZodError } from "zod";
import { db } from "@/db";
import { admin } from "@/db/schema";
import {
  buildSessionCookieOptions,
  createAdminSession,
  LOCKOUT_DURATION_MS,
  LOCKOUT_THRESHOLD,
} from "@/lib/auth/session";
import {
  jsonError,
  jsonOk,
  verifyTrustedOrigin,
  zodToFieldErrors,
} from "@/lib/http/responses";
import { verifyPassword } from "@/lib/security/crypto";
import { loginSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!verifyTrustedOrigin(req)) {
    return jsonError(403, "CSRF_FAILED", "Asal permintaan login tidak dipercaya.");
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "Format permintaan JSON tidak valid.");
  }

  let parsed;
  try {
    parsed = loginSchema.parse(raw);
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(400, "VALIDATION_ERROR", "Periksa email dan kata sandi Anda.", zodToFieldErrors(err));
    }
    return jsonError(400, "VALIDATION_ERROR", "Input login tidak valid.");
  }

  const now = new Date();

  const authOutcome = await db.transaction(async (tx) => {
    const [acct] = await tx
      .select()
      .from(admin)
      .where(eq(admin.email, parsed.email))
      .for("update");

    if (!acct) {
      return { status: "invalid" as const };
    }

    // Active lock check: do NOT extend lock on rejected attempts
    if (acct.lockedUntil && acct.lockedUntil > now) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((acct.lockedUntil.getTime() - now.getTime()) / 1000)
      );
      return { status: "locked" as const, retryAfterSeconds };
    }

    // If lock expired previously, treat counter as cleared before checking
    const baseFailures =
      acct.lockedUntil && acct.lockedUntil <= now ? 0 : acct.failedAttempts;

    if (!acct.isActive || !acct.passwordHash) {
      if (acct.lockedUntil && acct.lockedUntil <= now) {
        await tx
          .update(admin)
          .set({ failedAttempts: 0, lockedUntil: null, updatedAt: now })
          .where(eq(admin.adminId, acct.adminId));
      }
      return { status: "invalid" as const };
    }

    const match = await verifyPassword(parsed.password, acct.passwordHash);
    if (!match) {
      const nextFailures = baseFailures + 1;
      if (nextFailures >= LOCKOUT_THRESHOLD) {
        const lockedUntil = new Date(now.getTime() + LOCKOUT_DURATION_MS);
        await tx
          .update(admin)
          .set({
            failedAttempts: nextFailures,
            lockedUntil,
            updatedAt: now,
          })
          .where(eq(admin.adminId, acct.adminId));
        return {
          status: "locked" as const,
          retryAfterSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
        };
      }

      await tx
        .update(admin)
        .set({
          failedAttempts: nextFailures,
          lockedUntil: null,
          updatedAt: now,
        })
        .where(eq(admin.adminId, acct.adminId));
      return { status: "invalid" as const };
    }

    // Success: reset failure counters
    await tx
      .update(admin)
      .set({
        failedAttempts: 0,
        lockedUntil: null,
        updatedAt: now,
      })
      .where(eq(admin.adminId, acct.adminId));

    return {
      status: "ok" as const,
      admin: {
        adminId: acct.adminId,
        name: acct.name,
        email: acct.email,
        role: acct.role,
      },
    };
  });

  if (authOutcome.status === "locked") {
    return jsonError(
      423,
      "ACCOUNT_LOCKED",
      "Akun dikunci selama 15 menit setelah 5 percobaan masuk gagal. Silakan tunggu.",
      undefined,
      { "Retry-After": String(authOutcome.retryAfterSeconds) }
    );
  }

  if (authOutcome.status === "invalid") {
    return jsonError(401, "INVALID_CREDENTIALS", "Email atau kata sandi tidak valid.");
  }

  const session = await createAdminSession(authOutcome.admin.adminId, now);
  const res = jsonOk({
    admin: authOutcome.admin,
    csrfToken: session.csrfToken,
    expiresAt: session.expiresAt.toISOString(),
  });
  res.cookies.set({
    ...buildSessionCookieOptions(session.expiresAt),
    value: session.rawToken,
  });
  return res;
}
