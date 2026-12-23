import { NextRequest } from "next/server";
import { and, eq, isNull, sql } from "drizzle-orm";
import { ZodError } from "zod";
import { db } from "@/db";
import { admin, adminSession, passwordResetToken } from "@/db/schema";
import { recordCmsAudit, requireAdminApi } from "@/lib/auth/session";
import { jsonError, jsonOk, parsePositiveInt, zodToFieldErrors } from "@/lib/http/responses";
import { advisoryLockKey } from "@/lib/security/crypto";
import { updateAccountSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi(req, { requireSuperAdmin: true, requireCsrf: true });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const targetId = parsePositiveInt(id);
  if (!targetId) return jsonError(404, "ACCOUNT_NOT_FOUND", "Akun tidak ditemukan.");

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return jsonError(400, "VALIDATION_ERROR", "Format JSON tidak valid.");
  }

  let parsed;
  try {
    parsed = updateAccountSchema.parse(raw);
  } catch (err) {
    if (err instanceof ZodError) {
      return jsonError(400, "VALIDATION_ERROR", "Perubahan akun tidak valid.", zodToFieldErrors(err));
    }
    return jsonError(400, "VALIDATION_ERROR", "Input tidak valid.");
  }

  const now = new Date();

  const outcome = await db.transaction(async (tx) => {
    // Serialize ALL active SuperAdmin count mutations under one shared lock (01-system-and-database.md rule 2)
    const lockId = advisoryLockKey("admin", "superadmin_guard");
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${lockId})`);

    // Re-read actor permissions inside transaction
    const [actor] = await tx
      .select()
      .from(admin)
      .where(eq(admin.adminId, guard.session.admin.adminId))
      .limit(1);
    if (!actor || !actor.isActive || actor.role !== "SuperAdmin") {
      return { kind: "forbidden" as const };
    }

    const [target] = await tx
      .select()
      .from(admin)
      .where(eq(admin.adminId, targetId))
      .for("update");

    if (!target) return { kind: "not_found" as const };

    const nextRole = parsed.role ?? target.role;
    const nextActive = parsed.isActive ?? target.isActive;

    // Pending users without password/activation cannot be activated directly without completing setup
    if (nextActive && (!target.passwordHash || !target.activatedAt)) {
      return { kind: "pending_setup" as const };
    }

    // Check if this change removes an active SuperAdmin
    const wasActiveSuper = target.isActive && target.role === "SuperAdmin";
    const willBeActiveSuper = nextActive && nextRole === "SuperAdmin";

    if (wasActiveSuper && !willBeActiveSuper) {
      const activeSupers = await tx
        .select({ id: admin.adminId })
        .from(admin)
        .where(and(eq(admin.isActive, true), eq(admin.role, "SuperAdmin")));

      if (activeSupers.length <= 1) {
        return { kind: "last_superadmin" as const };
      }
    }

    const [updated] = await tx
      .update(admin)
      .set({
        role: nextRole,
        isActive: nextActive,
        updatedAt: now,
      })
      .where(eq(admin.adminId, targetId))
      .returning();

    // Revoke affected sessions & unused tokens whenever account is deactivated or role changes
    if (!nextActive || nextRole !== target.role) {
      await tx.delete(adminSession).where(eq(adminSession.adminId, targetId));
      await tx
        .update(passwordResetToken)
        .set({ usedAt: now })
        .where(and(eq(passwordResetToken.adminId, targetId), isNull(passwordResetToken.usedAt)));
    }

    await recordCmsAudit(tx, {
      adminId: guard.session.admin.adminId,
      action: "update_admin_account",
      entityType: "admin",
      entityId: targetId,
    });

    return { kind: "ok" as const, updated };
  });

  if (outcome.kind === "forbidden") {
    return jsonError(403, "FORBIDDEN_ROLE", "Izin SuperAdmin Anda tidak lagi berlaku.");
  }
  if (outcome.kind === "not_found") {
    return jsonError(404, "ACCOUNT_NOT_FOUND", "Akun tidak ditemukan.");
  }
  if (outcome.kind === "pending_setup") {
    return jsonError(
      409,
      "ACCOUNT_PENDING_SETUP",
      "Pengurus yang diundang harus menyelesaikan pengaturan kata sandi terlebih dahulu."
    );
  }
  if (outcome.kind === "last_superadmin") {
    return jsonError(
      409,
      "LAST_SUPERADMIN_GUARD",
      "Tidak dapat menonaktifkan atau menurunkan peran SuperAdmin aktif terakhir."
    );
  }

  return jsonOk({
    adminId: outcome.updated.adminId,
    name: outcome.updated.name,
    email: outcome.updated.email,
    role: outcome.updated.role,
    isActive: outcome.updated.isActive,
  });
}
