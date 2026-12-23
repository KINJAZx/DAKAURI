import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { admin, adminSession, cmsAudit } from "@/db/schema";
import { isProduction } from "@/lib/env";
import { jsonError, verifyTrustedOrigin } from "@/lib/http/responses";
import {
  deriveCsrfToken,
  generateOpaqueToken,
  hashSessionToken,
  safeEqual,
} from "@/lib/security/crypto";

export const ADMIN_SESSION_COOKIE = "dakauri_admin_session";
export const SESSION_IDLE_MS = 2 * 60 * 60 * 1000; // 2 hours
export const LOCKOUT_THRESHOLD = 5;
export const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 60 minutes

export interface AuthenticatedAdmin {
  adminId: number;
  name: string;
  email: string;
  role: "SuperAdmin" | "Editor";
}

export interface SessionContext {
  sessionId: number;
  admin: AuthenticatedAdmin;
  csrfToken: string;
  expiresAt: Date;
}

export function buildSessionCookieOptions(expiresAt: Date) {
  return {
    name: ADMIN_SESSION_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isProduction(),
    path: "/",
    expires: expiresAt,
  };
}

export function buildClearSessionCookieOptions() {
  return {
    name: ADMIN_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isProduction(),
    path: "/",
    maxAge: 0,
  };
}

export async function createAdminSession(
  adminId: number,
  now = new Date()
): Promise<{ rawToken: string; csrfToken: string; expiresAt: Date; sessionId: number }> {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashSessionToken(rawToken);
  const csrfSecret = generateOpaqueToken(24);
  const expiresAt = new Date(now.getTime() + SESSION_IDLE_MS);

  const [created] = await db
    .insert(adminSession)
    .values({
      adminId,
      tokenHash,
      csrfSecret,
      lastActiveAt: now,
      expiresAt,
    })
    .returning({ sessionId: adminSession.sessionId });

  return {
    rawToken,
    csrfToken: deriveCsrfToken(csrfSecret),
    expiresAt,
    sessionId: created.sessionId,
  };
}

export async function resolveAdminSession(options?: {
  req?: NextRequest;
  touch?: boolean;
  now?: Date;
}): Promise<SessionContext | null> {
  const now = options?.now ?? new Date();
  let rawToken: string | undefined;

  if (options?.req) {
    rawToken = options.req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  } else {
    const store = await cookies();
    rawToken = store.get(ADMIN_SESSION_COOKIE)?.value;
  }

  if (!rawToken) return null;
  const tokenHash = hashSessionToken(rawToken);

  const rows = await db
    .select({
      sessionId: adminSession.sessionId,
      csrfSecret: adminSession.csrfSecret,
      expiresAt: adminSession.expiresAt,
      adminId: admin.adminId,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      isActive: admin.isActive,
    })
    .from(adminSession)
    .innerJoin(admin, eq(adminSession.adminId, admin.adminId))
    .where(and(eq(adminSession.tokenHash, tokenHash), gt(adminSession.expiresAt, now)))
    .limit(1);

  const row = rows[0];
  if (!row || !row.isActive) {
    return null;
  }

  let effectiveExpiresAt = row.expiresAt;
  if (options?.touch) {
    effectiveExpiresAt = new Date(now.getTime() + SESSION_IDLE_MS);
    await db
      .update(adminSession)
      .set({
        lastActiveAt: now,
        expiresAt: effectiveExpiresAt,
      })
      .where(eq(adminSession.sessionId, row.sessionId));
  }

  return {
    sessionId: row.sessionId,
    admin: {
      adminId: row.adminId,
      name: row.name,
      email: row.email,
      role: row.role,
    },
    csrfToken: deriveCsrfToken(row.csrfSecret),
    expiresAt: effectiveExpiresAt,
  };
}

export async function requireAdminApi(
  req: NextRequest,
  options?: {
    requireSuperAdmin?: boolean;
    requireCsrf?: boolean;
    touch?: boolean;
    now?: Date;
  }
): Promise<{ ok: true; session: SessionContext } | { ok: false; response: Response }> {
  const isMutation = !["GET", "HEAD", "OPTIONS"].includes(req.method.toUpperCase());
  const requireCsrf = options?.requireCsrf ?? isMutation;
  const touch = options?.touch ?? true;

  const session = await resolveAdminSession({
    req,
    touch: false,
    now: options?.now,
  });

  if (!session) {
    return {
      ok: false,
      response: jsonError(
        401,
        "SESSION_EXPIRED",
        "Sesi Anda telah berakhir atau belum masuk. Silakan masuk kembali."
      ),
    };
  }

  if (requireCsrf) {
    if (!verifyTrustedOrigin(req)) {
      return {
        ok: false,
        response: jsonError(403, "CSRF_FAILED", "Asal permintaan tidak dipercaya."),
      };
    }
    const headerToken = req.headers.get("x-csrf-token") ?? "";
    if (!headerToken || !safeEqual(headerToken, session.csrfToken)) {
      return {
        ok: false,
        response: jsonError(403, "CSRF_FAILED", "Token CSRF tidak valid atau hilang."),
      };
    }
  }

  if (options?.requireSuperAdmin && session.admin.role !== "SuperAdmin") {
    return {
      ok: false,
      response: jsonError(
        403,
        "FORBIDDEN_ROLE",
        "Halaman atau tindakan ini hanya dapat diakses oleh SuperAdmin."
      ),
    };
  }

  if (touch) {
    const now = options?.now ?? new Date();
    const newExpiry = new Date(now.getTime() + SESSION_IDLE_MS);
    await db
      .update(adminSession)
      .set({ lastActiveAt: now, expiresAt: newExpiry })
      .where(eq(adminSession.sessionId, session.sessionId));
    session.expiresAt = newExpiry;
  }

  return { ok: true, session };
}

export async function recordCmsAudit(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0] | typeof db,
  entry: {
    adminId: number | null;
    actorKind?: "Admin" | "System";
    action: string;
    entityType: string;
    entityId: string | number;
  }
) {
  await tx.insert(cmsAudit).values({
    adminId: entry.adminId,
    actorKind: entry.actorKind ?? (entry.adminId ? "Admin" : "System"),
    action: entry.action,
    entityType: entry.entityType,
    entityId: String(entry.entityId),
  });
}
