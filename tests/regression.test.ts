import "@/lib/loadEnv";
import net from "net";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db, pgClient } from "@/db";
import { getPgErrorCode } from "@/db/errors";
import { admin, division, inboxMessage, program, rateLimitBucket } from "@/db/schema";
import { POST as postMessage } from "@/app/api/v1/public/messages/route";
import { sendAccountActionLink, sendTransactionalEmail, setTestMailHook } from "@/lib/email/mailer";
import { checkProductionEnv, getCronSecret } from "@/lib/env";
import { getClientIp, getRateLimitSubject } from "@/lib/http/responses";
import { createCmsItem, deleteCmsItem } from "@/lib/services/cmsService";

const createdMessages: number[] = [];

function submit(key: string, body: string, headers: Record<string, string> = {}) {
  return postMessage(
    new NextRequest("http://localhost:3000/api/v1/public/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "idempotency-key": key, ...headers },
      body: JSON.stringify({
        fullName: "Penguji",
        institution: "Uji",
        email: "uji@example.invalid",
        inquiryType: "CSR",
        body,
        dataConsent: true,
      }),
    })
  );
}

function withXff(value: string) {
  return new NextRequest("http://localhost:3000/", { headers: { "x-forwarded-for": value } });
}

beforeEach(async () => {
  setTestMailHook(null);
  vi.stubEnv("TRUST_PROXY", "false");
  vi.stubEnv("TRUST_PROXY_HOPS", "1");
  await db.delete(rateLimitBucket).where(eq(rateLimitBucket.scope, "public_messages"));
});

afterEach(() => vi.unstubAllEnvs());

afterAll(async () => {
  setTestMailHook(null);
  if (createdMessages.length > 0) {
    await db.delete(inboxMessage).where(inArray(inboxMessage.messageId, createdMessages));
  }
  await db.delete(rateLimitBucket).where(eq(rateLimitBucket.scope, "public_messages"));
  await pgClient.end();
});

describe("Database errors reach officers as clear messages", () => {
  it("reports duplicates, records in use, missing references and impossible dates", async () => {
    const [actor] = await db.select().from(admin).limit(1);
    const [{ used }] = await db
      .select({ used: division })
      .from(division)
      .innerJoin(program, eq(program.divisionId, division.divisionId))
      .limit(1);

    await expect(
      createCmsItem("divisions", { name: used.name, description: "x" }, actor.adminId)
    ).rejects.toMatchObject({ status: 409, code: "CONFLICT" });

    await expect(
      deleteCmsItem("divisions", used.divisionId, used.version, actor.adminId)
    ).rejects.toMatchObject({ status: 409, code: "DEPENDENCY_CONFLICT" });

    const agenda = {
      title: "Uji",
      slug: `uji-${Date.now()}`,
      divisionId: 999999,
      eventDateTime: "2026-12-30T03:00:00.000Z",
      location: "Uji",
    };
    await expect(createCmsItem("agendas", agenda, actor.adminId)).rejects.toMatchObject({
      status: 400,
      code: "VALIDATION_ERROR",
    });

    await expect(
      createCmsItem("albums", { activityName: "Uji", activityDate: "2026-02-31" }, actor.adminId)
    ).rejects.toThrow("Tanggal tidak ada di kalender.");
  });

  it("finds the SQLSTATE behind Drizzle's wrapper and ignores other codes", async () => {
    const err = await db
      .insert(division)
      .values({ name: null as unknown as string, description: "x" })
      .catch((e: unknown) => e);
    expect(getPgErrorCode(err)).toBe("23502");
    expect(getPgErrorCode(Object.assign(new Error(), { code: "ECONNREFUSED" }))).toBeUndefined();
  });
});

describe("Public form limits", () => {
  it("answers every copy of a simultaneous submission with the same receipt", async () => {
    setTestMailHook(async () => {});
    const key = `reg-same-${Date.now()}`;
    const res = await Promise.all(
      [1, 2, 3].map(() => submit(key, "sama", { "x-test-client-ip": "198.51.100.9" }))
    );
    expect(res.map((r) => r.status)).toEqual([201, 201, 201]);
    const ids = new Set((await Promise.all(res.map((r) => r.json()))).map((b) => b.messageId));
    expect(ids.size).toBe(1);
    createdMessages.push(...ids);
  });

  it("does not lock out the sixth visitor when addresses are unknown", async () => {
    setTestMailHook(async () => {});
    for (let i = 0; i < 6; i++) {
      const res = await submit(`reg-anon-${Date.now()}-${i}`, `pesan ${i}`);
      expect(res.status).toBe(201);
      createdMessages.push((await res.json()).messageId);
    }
    expect(getRateLimitSubject(withXff("203.0.113.1"), 5)).toMatchObject({ limit: 100, identified: false });
  });

  it("takes the address written by the trusted proxy, not the one typed by the visitor", () => {
    vi.stubEnv("TRUST_PROXY", "true");
    expect(getClientIp(withXff("1.2.3.4, 203.0.113.7"))).toBe("203.0.113.7");
    vi.stubEnv("TRUST_PROXY_HOPS", "2");
    expect(getClientIp(withXff("1.2.3.4, 203.0.113.7, 10.0.0.1"))).toBe("203.0.113.7");
    expect(getClientIp(withXff("10.0.0.1"))).toBeNull();
  });
});

describe("Mail delivery", () => {
  it("delivers through SMTP", async () => {
    let received = "";
    const server = net.createServer((socket) => {
      let inData = false;
      socket.write("220 uji\r\n");
      socket.on("data", (chunk) => {
        for (const line of chunk.toString().split("\r\n")) {
          if (inData) {
            received += `${line}\n`;
            if (line === ".") {
              inData = false;
              socket.write("250 ok\r\n");
            }
          } else if (/^(EHLO|HELO|MAIL|RCPT)/i.test(line)) socket.write("250 ok\r\n");
          else if (/^DATA/i.test(line)) {
            inData = true;
            socket.write("354 lanjut\r\n");
          } else if (/^QUIT/i.test(line)) socket.end("221 selesai\r\n");
        }
      });
      socket.on("error", () => {});
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address() as net.AddressInfo;
    vi.stubEnv("MAIL_PROVIDER", "smtp");
    vi.stubEnv("SMTP_HOST", "127.0.0.1");
    vi.stubEnv("SMTP_PORT", String(port));
    vi.stubEnv("SMTP_USER", "");
    try {
      const sent = await sendAccountActionLink({
        to: "pengurus@example.invalid",
        name: "Uji",
        purpose: "Invite",
        rawToken: "token-uji",
      });
      expect(sent.delivered).toBe(true);
      expect(received).toContain("pengurus@example.invalid");
      expect(received).toContain("Undangan");
    } finally {
      server.close();
    }
  });

  it("fails loudly instead of claiming delivery", async () => {
    const mail = { to: "a@example.invalid", subject: "s", text: "t", kind: "admin_invite" as const };
    vi.stubEnv("MAIL_PROVIDER", "smtp");
    vi.stubEnv("SMTP_HOST", "");
    await expect(sendTransactionalEmail(mail)).rejects.toThrow("SMTP_HOST");
    vi.stubEnv("MAIL_PROVIDER", "salah-ketik");
    await expect(sendTransactionalEmail(mail)).rejects.toThrow("tidak dikenal");
    vi.stubEnv("MAIL_PROVIDER", "console");
    vi.stubEnv("NODE_ENV", "production");
    await expect(sendTransactionalEmail(mail)).rejects.toThrow("tidak mengirim email");
  });
});

describe("Production configuration", () => {
  it("rejects missing, sample and short secrets", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CRON_SECRET", "");
    expect(() => getCronSecret()).toThrow("CRON_SECRET");
    vi.stubEnv("CRON_SECRET", "replace-with-32-byte-random-hex-cron-secret");
    expect(checkProductionEnv().errors.join()).toContain("nilai contoh");
    vi.stubEnv("CRON_SECRET", "pendek");
    expect(checkProductionEnv().errors.join()).toContain("minimal 32");
    vi.stubEnv("CRON_SECRET", "a".repeat(64));
    expect(getCronSecret()).toBe("a".repeat(64));
  });
});
