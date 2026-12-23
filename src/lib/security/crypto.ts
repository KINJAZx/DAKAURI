import crypto from "crypto";
import bcrypt from "bcryptjs";
import { getRateLimitSecret, getSessionSecret } from "@/lib/env";

const BCRYPT_ROUNDS = 12;

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

export function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input, "utf8").digest("hex");
}

export function hmacHex(input: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(input, "utf8").digest("hex");
}

export function hashSessionToken(rawToken: string): string {
  return hmacHex(rawToken, getSessionSecret());
}

export function hashSubjectIp(ip: string): string {
  return hmacHex(ip.trim().toLowerCase(), getRateLimitSecret());
}

export function hashSubmissionKey(key: string): string {
  return hmacHex(key.trim(), getRateLimitSecret());
}

export function deriveCsrfToken(csrfSecret: string): string {
  return hmacHex(csrfSecret, getSessionSecret());
}

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function advisoryLockKey(namespace: string, key: string): bigint {
  const digest = crypto.createHash("sha256").update(`${namespace}:${key}`).digest();
  return digest.readBigInt64BE(0);
}
