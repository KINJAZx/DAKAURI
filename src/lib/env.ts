import path from "path";

export function getAppOrigin(): string {
  return (process.env.APP_ORIGIN ?? "http://localhost:3000").replace(/\/+$/, "");
}

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET ?? "dev-only-session-secret-change-me";
}

export function getRateLimitSecret(): string {
  return process.env.RATE_LIMIT_SECRET ?? "dev-only-rate-limit-secret-change-me";
}

export function getCronSecret(): string {
  return process.env.CRON_SECRET ?? "dev-only-cron-secret-change-me";
}

export function getPrivateStorageDir(): string {
  const dir = process.env.PRIVATE_STORAGE_DIR ?? ".storage/private";
  return path.isAbsolute(dir) ? dir : path.resolve(process.cwd(), dir);
}

export function isTrustProxyEnabled(): boolean {
  return process.env.TRUST_PROXY === "true";
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}
