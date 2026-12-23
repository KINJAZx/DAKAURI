import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { getAppOrigin, getTrustProxyHops, isTrustProxyEnabled } from "@/lib/env";

export const NO_STORE_HEADERS: Record<string, string> = {
  "Cache-Control": "private, no-store, max-age=0",
};

export interface ApiErrorBody {
  error: {
    code: string;
    message?: string;
    fields?: Record<string, string>;
  };
}

export function jsonOk<T>(data: T, status = 200, extraHeaders?: Record<string, string>) {
  return NextResponse.json(data, {
    status,
    headers: {
      ...NO_STORE_HEADERS,
      ...extraHeaders,
    },
  });
}

export function jsonCreated<T>(data: T, extraHeaders?: Record<string, string>) {
  return jsonOk(data, 201, extraHeaders);
}

export function jsonNoContent(extraHeaders?: Record<string, string>) {
  return new NextResponse(null, {
    status: 204,
    headers: {
      ...NO_STORE_HEADERS,
      ...extraHeaders,
    },
  });
}

export function jsonError(
  status: number,
  code: string,
  message?: string,
  fields?: Record<string, string>,
  extraHeaders?: Record<string, string>
) {
  const body: ApiErrorBody = {
    error: {
      code,
      ...(message ? { message } : {}),
      ...(fields && Object.keys(fields).length > 0 ? { fields } : {}),
    },
  };
  return NextResponse.json(body, {
    status,
    headers: {
      ...NO_STORE_HEADERS,
      ...extraHeaders,
    },
  });
}

export function zodToFieldErrors(err: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
    if (!fields[key]) {
      fields[key] = issue.message;
    }
  }
  return fields;
}

/**
 * Returns the visitor address, or null when it cannot be established safely.
 * Each trusted proxy appends the address it saw, so count from the right: entries further left
 * can be typed by the visitor and must not be believed.
 */
export function getClientIp(req: NextRequest): string | null {
  if (isTrustProxyEnabled()) {
    const chain = (req.headers.get("x-forwarded-for") ?? "")
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    return chain[chain.length - getTrustProxyHops()] ?? null;
  }
  if (process.env.NODE_ENV === "test") {
    return req.headers.get("x-test-client-ip")?.trim() || null;
  }
  return null;
}

/** Shared ceiling for visitors whose address is unknown, so one person cannot block everybody. */
const UNIDENTIFIED_LIMIT_FACTOR = 20;

export function getRateLimitSubject(
  req: NextRequest,
  limitPerIp: number
): { subjectIp: string; limit: number; identified: boolean } {
  const ip = getClientIp(req);
  return ip
    ? { subjectIp: ip, limit: limitPerIp, identified: true }
    : { subjectIp: "unidentified", limit: limitPerIp * UNIDENTIFIED_LIMIT_FACTOR, identified: false };
}

export function verifyTrustedOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  const configured = getAppOrigin();
  const requestOrigin = req.nextUrl.origin;

  const allowed = new Set<string>([configured, requestOrigin]);
  if (process.env.NODE_ENV !== "production") {
    allowed.add("http://localhost:3000");
    allowed.add("http://127.0.0.1:3000");
  }

  if (origin) {
    return allowed.has(origin.replace(/\/+$/, ""));
  }
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      return allowed.has(refOrigin);
    } catch {
      return false;
    }
  }
  // Allow direct non-browser calls in automated test environment when origin header absent
  return process.env.NODE_ENV === "test";
}

export function parsePositiveInt(raw: string | null | undefined): number | null {
  if (!raw || !/^\d+$/.test(raw.trim())) return null;
  const n = Number(raw.trim());
  if (!Number.isSafeInteger(n) || n <= 0) return null;
  return n;
}

export function parseIfMatchVersion(req: NextRequest): number | null {
  const header = req.headers.get("if-match");
  if (!header) return null;
  const cleaned = header.trim().replace(/^W\//i, "").replace(/^"|"$/g, "");
  return parsePositiveInt(cleaned);
}
