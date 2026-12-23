import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { rateLimitBucket } from "@/db/schema";
import { advisoryLockKey, hashSubjectIp } from "@/lib/security/crypto";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  currentCount: number;
}

export class RateLimitStorageError extends Error {
  constructor(message = "Layanan pembatas laju sementara tidak tersedia.") {
    super(message);
    this.name = "RateLimitStorageError";
  }
}

/**
 * Checks and optionally reserves 1 slot in a rolling window using minute-granular buckets
 * inside PostgreSQL, serialized per (scope, subjectHash) with a transaction advisory lock.
 */
export async function checkRollingRateLimit(params: {
  scope: string;
  subjectIp: string;
  limit: number;
  windowMs: number;
  now?: Date;
  consume?: boolean;
  tx?: Parameters<Parameters<typeof db.transaction>[0]>[0];
}): Promise<RateLimitResult> {
  const now = params.now ?? new Date();
  const subjectHash = hashSubjectIp(params.subjectIp);
  // Exclude left boundary: strictly greater than now - windowMs
  const cutoff = new Date(now.getTime() - params.windowMs);
  // 1-second bucket precision for exact rolling expiry testing
  const currentBucket = new Date(Math.floor(now.getTime() / 1000) * 1000);

  const run = async (
    executor: Parameters<Parameters<typeof db.transaction>[0]>[0]
  ): Promise<RateLimitResult> => {
    const lockId = advisoryLockKey(`rl:${params.scope}`, subjectHash);
    await executor.execute(sql`SELECT pg_advisory_xact_lock(${lockId})`);

    const rows = await executor
      .select({
        windowStart: rateLimitBucket.windowStart,
        hitCount: rateLimitBucket.hitCount,
      })
      .from(rateLimitBucket)
      .where(
        and(
          eq(rateLimitBucket.scope, params.scope),
          eq(rateLimitBucket.subjectHash, subjectHash),
          gt(rateLimitBucket.windowStart, cutoff)
        )
      )
      .orderBy(rateLimitBucket.windowStart);

    const total = rows.reduce((sum, r) => sum + r.hitCount, 0);

    if (total >= params.limit) {
      const oldest = rows[0]?.windowStart ?? now;
      const retryMs = Math.max(1000, oldest.getTime() + params.windowMs - now.getTime());
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil(retryMs / 1000),
        currentCount: total,
      };
    }

    if (params.consume !== false) {
      await executor
        .insert(rateLimitBucket)
        .values({
          scope: params.scope,
          subjectHash,
          windowStart: currentBucket,
          hitCount: 1,
        })
        .onConflictDoUpdate({
          target: [
            rateLimitBucket.scope,
            rateLimitBucket.subjectHash,
            rateLimitBucket.windowStart,
          ],
          set: {
            hitCount: sql`${rateLimitBucket.hitCount} + 1`,
          },
        });
    }

    return {
      allowed: true,
      retryAfterSeconds: 0,
      currentCount: total + (params.consume !== false ? 1 : 0),
    };
  };

  try {
    if (params.tx) {
      return await run(params.tx);
    }
    return await db.transaction(run);
  } catch (err) {
    if (err instanceof RateLimitStorageError) throw err;
    throw new RateLimitStorageError();
  }
}
