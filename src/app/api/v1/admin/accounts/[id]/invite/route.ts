import { NextRequest } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { admin, passwordResetToken } from "@/db/schema";
import {
  recordCmsAudit,
  requireAdminApi,
  RESET_TOKEN_TTL_MS,
} from "@/lib/auth/session";
import { sendAccountActionLink } from "@/lib/email/mailer";
import { jsonError, jsonOk, parsePositiveInt } from "@/lib/http/responses";
import { generateOpaqueToken, sha256Hex } from "@/lib/security/crypto";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi(req, { requireSuperAdmin: true, requireCsrf: true });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const targetId = parsePositiveInt(id);
  if (!targetId) return jsonError(404, "ACCOUNT_NOT_FOUND", "Akun tidak ditemukan.");

  const now = new Date();
  const res = await db.transaction(async (tx) => {
    const [target] = await tx
      .select()
      .from(admin)
      .where(eq(admin.adminId, targetId))
      .for("update");

    if (!target) return { kind: "not_found" as const };
    // Disabled former officers with prior activation cannot use invite resend
    if (target.isActive || target.activatedAt !== null) {
      return { kind: "not_pending" as const };
    }

    await tx
      .update(passwordResetToken)
      .set({ usedAt: now })
      .where(
        and(
          eq(passwordResetToken.adminId, targetId),
          eq(passwordResetToken.purpose, "Invite"),
          isNull(passwordResetToken.usedAt)
        )
      );

    const rawToken = generateOpaqueToken(32);
    await tx.insert(passwordResetToken).values({
      adminId: targetId,
      tokenHash: sha256Hex(rawToken),
      purpose: "Invite",
      expiresAt: new Date(now.getTime() + RESET_TOKEN_TTL_MS),
    });

    await tx
      .update(admin)
      .set({ invitedAt: now, updatedAt: now })
      .where(eq(admin.adminId, targetId));

    await recordCmsAudit(tx, {
      adminId: guard.session.admin.adminId,
      action: "resend_admin_invite",
      entityType: "admin",
      entityId: targetId,
    });

    return { kind: "ok" as const, email: target.email, name: target.name, rawToken };
  });

  if (res.kind === "not_found") {
    return jsonError(404, "ACCOUNT_NOT_FOUND", "Akun tidak ditemukan.");
  }
  if (res.kind === "not_pending") {
    return jsonError(
      409,
      "ACCOUNT_NOT_PENDING",
      "Kirim ulang undangan hanya berlaku untuk akun baru yang belum pernah diaktifkan."
    );
  }

  let inviteDelivered = true;
  try {
    await sendAccountActionLink({
      to: res.email,
      name: res.name,
      purpose: "Invite",
      rawToken: res.rawToken,
    });
  } catch {
    inviteDelivered = false;
  }

  return jsonOk({
    adminId: targetId,
    inviteDelivered,
    message: inviteDelivered
      ? "Tautan undangan baru telah dikirim (tautan lama dibatalkan)."
      : "Tautan baru dibuat, tetapi pengiriman email gagal.",
  });
}
