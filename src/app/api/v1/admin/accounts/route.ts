import { NextRequest } from "next/server";
import { asc, eq } from "drizzle-orm";
import { ZodError } from "zod";
import { db } from "@/db";
import { getPgErrorCode, PG_UNIQUE_VIOLATION } from "@/db/errors";
import { admin, passwordResetToken } from "@/db/schema";
import {
  recordCmsAudit,
  requireAdminApi,
  RESET_TOKEN_TTL_MS,
} from "@/lib/auth/session";
import { sendAccountActionLink } from "@/lib/email/mailer";
import { jsonCreated, jsonError, jsonOk, zodToFieldErrors } from "@/lib/http/responses";
import { generateOpaqueToken, sha256Hex } from "@/lib/security/crypto";
import { createAccountSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const guard = await requireAdminApi(req, { requireSuperAdmin: true, requireCsrf: false });
  if (!guard.ok) return guard.response;

  const now = new Date();
  const rows = await db
    .select({
      adminId: admin.adminId,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      isActive: admin.isActive,
      invitedAt: admin.invitedAt,
      activatedAt: admin.activatedAt,
      failedAttempts: admin.failedAttempts,
      lockedUntil: admin.lockedUntil,
      createdAt: admin.createdAt,
    })
    .from(admin)
    .orderBy(asc(admin.adminId));

  return jsonOk({
    items: rows.map((r) => ({
      adminId: r.adminId,
      name: r.name,
      email: r.email,
      role: r.role,
      isActive: r.isActive,
      isPendingInvite: !r.isActive && r.activatedAt === null,
      isLocked: Boolean(r.lockedUntil && r.lockedUntil > now),
      lockedUntil: r.lockedUntil && r.lockedUntil > now ? r.lockedUntil.toISOString() : null,
      invitedAt: r.invitedAt?.toISOString() ?? null,
      activatedAt: r.activatedAt?.toISOString() ?? null,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: NextRequest) {
  const guard = await requireAdminApi(req, { requireSuperAdmin: true, requireCsrf: true });
  if (!guard.ok) return guard.response;

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "Format JSON tidak valid.");
  }

  let parsed;
  try {
    parsed = createAccountSchema.parse(raw);
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(400, "VALIDATION_ERROR", "Periksa isian akun pengurus.", zodToFieldErrors(err));
    }
    return jsonError(400, "VALIDATION_ERROR", "Input tidak valid.");
  }

  const now = new Date();
  let createdAccount: typeof admin.$inferSelect;
  let rawToken: string;

  try {
    const txRes = await db.transaction(async (tx) => {
      const [dup] = await tx
        .select({ id: admin.adminId })
        .from(admin)
        .where(eq(admin.email, parsed.email))
        .limit(1);
      if (dup) {
        return { dup: true as const };
      }

      const [inserted] = await tx
        .insert(admin)
        .values({
          name: parsed.name,
          email: parsed.email,
          role: parsed.role,
          isActive: false,
          passwordHash: null,
          invitedAt: now,
          activatedAt: null,
        })
        .returning();

      const tok = generateOpaqueToken(32);
      await tx.insert(passwordResetToken).values({
        adminId: inserted.adminId,
        tokenHash: sha256Hex(tok),
        purpose: "Invite",
        expiresAt: new Date(now.getTime() + RESET_TOKEN_TTL_MS),
      });

      await recordCmsAudit(tx, {
        adminId: guard.session.admin.adminId,
        action: "invite_admin_account",
        entityType: "admin",
        entityId: inserted.adminId,
      });

      return { dup: false as const, inserted, tok };
    });

    if (txRes.dup) {
      return jsonError(409, "DUPLICATE_EMAIL", "Alamat email pengurus sudah terdaftar.");
    }
    createdAccount = txRes.inserted;
    rawToken = txRes.tok;
  } catch (err) {
    if (getPgErrorCode(err) === PG_UNIQUE_VIOLATION) {
      return jsonError(409, "DUPLICATE_EMAIL", "Alamat email pengurus sudah terdaftar.");
    }
    return jsonError(500, "INTERNAL_ERROR", "Gagal membuat undangan akun.");
  }

  let inviteDelivered = true;
  try {
    await sendAccountActionLink({
      to: createdAccount.email,
      name: createdAccount.name,
      purpose: "Invite",
      rawToken,
    });
  } catch {
    inviteDelivered = false;
  }

  return jsonCreated({
    adminId: createdAccount.adminId,
    name: createdAccount.name,
    email: createdAccount.email,
    role: createdAccount.role,
    isActive: createdAccount.isActive,
    isPendingInvite: true,
    inviteDelivered,
    message: inviteDelivered
      ? "Undangan akun pengurus telah dikirim melalui email."
      : "Akun undangan dibuat, tetapi pengiriman email gagal. Gunakan tombol Kirim Ulang Undangan.",
  });
}
