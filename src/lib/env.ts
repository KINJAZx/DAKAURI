import path from "path";

const MIN_SECRET_LENGTH = 32;
const SECRET_NAMES = ["SESSION_SECRET", "RATE_LIMIT_SECRET", "CRON_SECRET"] as const;
type SecretName = (typeof SECRET_NAMES)[number];

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

function secretProblem(name: SecretName): string | null {
  const value = process.env[name]?.trim();
  if (!value) return `${name} belum diisi.`;
  if (/^(replace-with|dev-only)/.test(value)) return `${name} masih memakai nilai contoh.`;
  if (value.length < MIN_SECRET_LENGTH) return `${name} minimal ${MIN_SECRET_LENGTH} karakter.`;
  return null;
}

/** Production never falls back to a value that is readable in the source code. */
function getSecret(name: SecretName): string {
  if (isProduction()) {
    const problem = secretProblem(name);
    if (problem) throw new Error(problem);
  }
  return process.env[name]?.trim() || `dev-only-${name.toLowerCase()}`;
}

export function getAppOrigin(): string {
  return (process.env.APP_ORIGIN ?? "http://localhost:3000").replace(/\/+$/, "");
}

export function getSessionSecret(): string {
  return getSecret("SESSION_SECRET");
}

export function getRateLimitSecret(): string {
  return getSecret("RATE_LIMIT_SECRET");
}

export function getCronSecret(): string {
  return getSecret("CRON_SECRET");
}

export function getPrivateStorageDir(): string {
  const dir = process.env.PRIVATE_STORAGE_DIR ?? ".storage/private";
  return path.isAbsolute(dir) ? dir : path.resolve(/*turbopackIgnore: true*/ process.cwd(), dir);
}

export function isTrustProxyEnabled(): boolean {
  return process.env.TRUST_PROXY === "true";
}

/** Number of trusted proxies in front of the app. Each one appends one address to X-Forwarded-For. */
export function getTrustProxyHops(): number {
  const hops = Number(process.env.TRUST_PROXY_HOPS ?? "1");
  return Number.isInteger(hops) && hops >= 1 ? hops : 1;
}

/** Checked once when the production server starts. Errors make every page answer 500, warnings are only logged. */
export function checkProductionEnv(): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!process.env.DATABASE_URL?.trim()) errors.push("DATABASE_URL belum diisi.");
  if (!process.env.APP_ORIGIN?.trim()) errors.push("APP_ORIGIN belum diisi.");
  for (const name of SECRET_NAMES) {
    const problem = secretProblem(name);
    if (problem) errors.push(problem);
  }

  const provider = (process.env.MAIL_PROVIDER ?? "console").trim().toLowerCase();
  if (provider === "smtp") {
    if (!process.env.SMTP_HOST?.trim()) errors.push("MAIL_PROVIDER=smtp membutuhkan SMTP_HOST.");
  } else if (provider === "resend") {
    if (!process.env.RESEND_API_KEY?.trim()) {
      errors.push("MAIL_PROVIDER=resend membutuhkan RESEND_API_KEY.");
    }
  } else if (provider === "console") {
    warnings.push("MAIL_PROVIDER=console: undangan, reset sandi dan notifikasi TIDAK dikirim.");
  } else {
    errors.push(`MAIL_PROVIDER "${provider}" tidak dikenal. Pilih smtp, resend atau console.`);
  }

  if (!isTrustProxyEnabled()) {
    warnings.push(
      "TRUST_PROXY tidak aktif: alamat pengunjung tidak dikenali, jadi batas pengiriman dihitung bersama. Aktifkan bila server berada di belakang reverse proxy."
    );
  }

  return { errors, warnings };
}
