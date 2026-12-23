/**
 * Returns the PostgreSQL SQLSTATE of an error, or undefined when it did not come from PostgreSQL.
 * Drizzle wraps driver errors in DrizzleQueryError, so the code sits on `cause`.
 */
export function getPgErrorCode(err: unknown): string | undefined {
  let current: unknown = err;
  for (let depth = 0; depth < 5 && current && typeof current === "object"; depth++) {
    const { code, cause } = current as { code?: unknown; cause?: unknown };
    if (typeof code === "string" && /^[0-9A-Z]{5}$/.test(code)) return code;
    current = cause;
  }
  return undefined;
}

export const PG_UNIQUE_VIOLATION = "23505";
