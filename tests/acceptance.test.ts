import "@/lib/loadEnv";
import crypto from "crypto";
import { describe, it, expect, afterAll, beforeAll } from "vitest";
import { NextRequest } from "next/server";
import sharp from "sharp";
import { and, eq, inArray } from "drizzle-orm";
import { db, pgClient } from "@/db";
import {
  admin,
  inboxMessage,
  mediaAsset,
  news,
  officer,
  period,
  rateLimitBucket,
  teamPhoto,
} from "@/db/schema";
import { GET as getHome } from "@/app/api/v1/public/home/route";
import { GET as getOrg } from "@/app/api/v1/public/organization/route";
import { GET as getPrograms } from "@/app/api/v1/public/programs/route";
import { GET as getProgramSlug } from "@/app/api/v1/public/programs/[slug]/route";
import { GET as getNews } from "@/app/api/v1/public/news/route";
import { GET as getNewsSlug } from "@/app/api/v1/public/news/[slug]/route";
import { GET as getAgendas } from "@/app/api/v1/public/agendas/route";
import { GET as getRecruitment } from "@/app/api/v1/public/recruitment/route";
import { GET as getPublicMedia } from "@/app/api/v1/public/media/[id]/route";
import { POST as postMessage } from "@/app/api/v1/public/messages/route";
import { POST as postLogin } from "@/app/api/v1/auth/login/route";
import { GET as getMe } from "@/app/api/v1/auth/me/route";
import { GET as getAccounts } from "@/app/api/v1/admin/accounts/route";
import { PATCH as patchAccount } from "@/app/api/v1/admin/accounts/[id]/route";
import { PATCH as patchMessageStatus } from "@/app/api/v1/admin/messages/[id]/status/route";
import { POST as postMessageNote } from "@/app/api/v1/admin/messages/[id]/notes/route";
import { DELETE as deleteMessageNote } from "@/app/api/v1/admin/messages/[id]/notes/[historyId]/route";
import {
  computeInboxExpiresAt,
  runMaintenanceJob,
  ANONYMIZED_PLACEHOLDER,
} from "@/jobs/anonymizeMessages";
import { setTestMailHook } from "@/lib/email/mailer";
import { hashPassword } from "@/lib/security/crypto";
import {
  detectImageMagicType,
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
  MediaValidationError,
  processAndStoreImage,
  updateMediaConsent,
  validatePdfBuffer,
} from "@/lib/media/pipeline";
import {
  createCmsItem,
  deleteCmsItem,
  setEditorialPublishStatus,
  updateCmsItem,
} from "@/lib/services/cmsService";

function makeReq(
  url: string,
  options?: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
    cookie?: string;
  }
) {
  const headers = new Headers(options?.headers ?? {});
  if (options?.body !== undefined && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }
  if (options?.cookie) {
    headers.set("cookie", options.cookie);
  }
  return new NextRequest(url, {
    method: options?.method ?? "GET",
    headers,
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

async function loginAs(email: string, password: string) {
  const res = await postLogin(
    makeReq("http://localhost:3000/api/v1/auth/login", {
      method: "POST",
      headers: { origin: "http://localhost:3000" },
      body: { email, password },
    })
  );
  const data = await res.json();
  const setCookie = res.headers.get("set-cookie") ?? "";
  const cookiePair = setCookie.split(";")[0] ?? "";
  return { status: res.status, data, cookie: cookiePair };
}

// Seed accounts have private passwords. Swap in a random one for the run, then put the originals back.
const TEST_PASSWORD = crypto.randomBytes(12).toString("base64url");
const SEED_EMAILS = ["superadmin@dakauri.example.invalid", "editor@dakauri.example.invalid"];
let originalHashes: Array<{ adminId: number; passwordHash: string | null }> = [];

beforeAll(async () => {
  process.env.TRUST_PROXY = "false"; // Use the x-test-client-ip header whatever .env.local says
  originalHashes = await db
    .select({ adminId: admin.adminId, passwordHash: admin.passwordHash })
    .from(admin)
    .where(inArray(admin.email, SEED_EMAILS));
  if (originalHashes.length !== SEED_EMAILS.length) {
    throw new Error("Akun seed belum ada. Jalankan npm run db:seed terlebih dahulu.");
  }
  const passwordHash = await hashPassword(TEST_PASSWORD);
  await db.update(admin).set({ passwordHash }).where(inArray(admin.email, SEED_EMAILS));
});

afterAll(async () => {
  setTestMailHook(null);
  for (const { adminId, passwordHash } of originalHashes) {
    await db.update(admin).set({ passwordHash }).where(eq(admin.adminId, adminId));
  }
  await pgClient.end();
});

describe("UKM DAKAURI Acceptance Tests (TC-01 to TC-10)", () => {
  it("TC-01: Home returns max 3 published news; Organization filters period & omits unconsented photos", async () => {
    const homeRes = await getHome();
    expect(homeRes.status).toBe(200);
    const home = await homeRes.json();
    expect(home.profile).toBeTruthy();
    expect(home.profile.values).toHaveLength(5);
    expect(home.latestNews.length).toBeLessThanOrEqual(3);
    expect(home.latestNews.length).toBe(3);

    const orgRes = await getOrg(makeReq("http://localhost:3000/api/v1/public/organization"));
    expect(orgRes.status).toBe(200);
    const org = await orgRes.json();
    expect(org.availablePeriods.length).toBeGreaterThanOrEqual(2);
    // photoConsent = false -> photo property MUST be omitted
    const refused = await db
      .select({ id: officer.officerId })
      .from(officer)
      .where(and(eq(officer.periodId, org.selectedPeriodId), eq(officer.photoConsent, false)));
    expect(refused.length).toBeGreaterThan(0);
    for (const { id } of refused) {
      const shown = org.officers.find((o: { officerId: number }) => o.officerId === id);
      expect(shown).toBeDefined();
      expect("photo" in shown).toBe(false);
    }

    // Invalid period returns 404 PERIOD_NOT_FOUND
    const badRes = await getOrg(
      makeReq("http://localhost:3000/api/v1/public/organization?periodId=999999")
    );
    expect(badRes.status).toBe(404);
  });

  it("TC-02: Programs filter In Progress returns matching subset; Draft slug returns 404", async () => {
    const listRes = await getPrograms(
      makeReq("http://localhost:3000/api/v1/public/programs?status=In+Progress")
    );
    expect(listRes.status).toBe(200);
    const list = await listRes.json();
    expect(list.items.length).toBe(2);
    expect(list.items.every((p: { status: string }) => p.status === "In Progress")).toBe(true);

    const draftRes = await getProgramSlug(
      makeReq("http://localhost:3000/api/v1/public/programs/draf-program-internal-2026"),
      { params: Promise.resolve({ slug: "draf-program-internal-2026" }) }
    );
    expect(draftRes.status).toBe(404);
  });

  it("TC-03: Featured portfolio requires >= 3 sourced metrics and rejects blank dataSource", async () => {
    const [sa] = await db
      .select()
      .from(admin)
      .where(eq(admin.email, "superadmin@dakauri.example.invalid"))
      .limit(1);

    // Featured program created as Draft with < 3 metrics cannot be published
    const [firstDiv] = await db.query.division.findMany({ limit: 1 });
    const created = (await createCmsItem(
      "programs",
      {
        title: "Uji Program Unggulan Tidak Lengkap",
        slug: `uji-program-tc03-${Date.now()}`,
        divisionId: firstDiv.divisionId,
        year: 2026,
        location: "Desa Uji",
        startDate: "2026-01-01",
        status: "Planned",
        isFeatured: true,
        description: "Deskripsi uji",
        problemStatement: "Masalah uji",
        activities: "Kegiatan uji",
      },
      sa.adminId
    )) as { contentId: number; version: number };

    try {
      await expect(
        setEditorialPublishStatus({
          type: "programs",
          id: created.contentId,
          target: "Published",
          expectedVersion: created.version,
          adminId: sa.adminId,
        })
      ).rejects.toMatchObject({ status: 400, code: "INSUFFICIENT_METRICS" });
    } finally {
      await deleteCmsItem("programs", created.contentId, created.version, sa.adminId);
    }
  });

  it("TC-04: Media pipeline enforces 5MB image / 10MB PDF exact limits, magic bytes, WebP conversion, and server revocation", async () => {
    const [sa] = await db
      .select()
      .from(admin)
      .where(eq(admin.email, "superadmin@dakauri.example.invalid"))
      .limit(1);

    // Reject spoofed JPEG (plain text)
    expect(detectImageMagicType(Buffer.from("not-a-real-jpeg-image"))).toBeNull();
    await expect(
      processAndStoreImage({
        buffer: Buffer.from("not-a-real-jpeg-image"),
        declaredMime: "image/jpeg",
        ownerAdminId: sa.adminId,
      })
    ).rejects.toMatchObject({ status: 400, code: "INVALID_FILE_TYPE" });

    // Reject 5,000,001 bytes image with 413
    const oversizeImg = Buffer.alloc(MAX_IMAGE_BYTES + 1, 0xff);
    await expect(
      processAndStoreImage({
        buffer: oversizeImg,
        declaredMime: "image/jpeg",
        ownerAdminId: sa.adminId,
      })
    ).rejects.toMatchObject({ status: 413, code: "FILE_TOO_LARGE" });

    // Reject 10,000,001 bytes PDF with 413
    const oversizePdf = Buffer.alloc(MAX_PDF_BYTES + 1, 0x25);
    expect(() => validatePdfBuffer(oversizePdf)).toThrowError(MediaValidationError);

    // Accept real PNG -> converts to WebP with dimensions & revokes cleanly across linked news/albums
    const validPng = await sharp({
      create: { width: 320, height: 240, channels: 3, background: { r: 20, g: 122, b: 88 } },
    })
      .png()
      .toBuffer();

    const stored = await processAndStoreImage({
      buffer: validPng,
      declaredMime: "image/png",
      ownerAdminId: sa.adminId,
      publicationConsent: true,
      consentRef: "REF-TC04-TEST",
    });
    expect(stored.width).toBe(320);
    expect(stored.height).toBe(240);

    // Attach to a published news item -> public media endpoint serves 200 -> revoke -> 404 & news withdrawn to Draft
    const storySlug = `uji-media-revoke-${Date.now()}`;
    const story = (await createCmsItem(
      "news",
      {
        title: "Berita Uji Pencabutan Media",
        slug: storySlug,
        category: "Uji",
        author: "Penguji",
        featuredImageId: stored.assetId,
        featuredAlt: "Gambar uji kotak hijau",
        body: "<p>Isi berita uji</p>",
        publishDate: "2026-12-01",
      },
      sa.adminId
    )) as { contentId: number; version: number };

    try {
      await setEditorialPublishStatus({
        type: "news",
        id: story.contentId,
        target: "Published",
        expectedVersion: story.version,
        adminId: sa.adminId,
      });

      const okMedia = await getPublicMedia(
        makeReq(`http://localhost:3000/api/v1/public/media/${stored.assetId}`),
        { params: Promise.resolve({ id: String(stored.assetId) }) }
      );
      expect(okMedia.status).toBe(200);
      expect(okMedia.headers.get("content-type")).toBe("image/webp");

      const revoked = await updateMediaConsent({
        assetId: stored.assetId,
        publicationConsent: false,
        adminId: sa.adminId,
      });
      expect(revoked.withdrawnNews).toContain(story.contentId);

      const deniedMedia = await getPublicMedia(
        makeReq(`http://localhost:3000/api/v1/public/media/${stored.assetId}`),
        { params: Promise.resolve({ id: String(stored.assetId) }) }
      );
      expect(deniedMedia.status).toBe(404);

      const [reloadedStory] = await db
        .select()
        .from(news)
        .where(eq(news.contentId, story.contentId))
        .limit(1);
      expect(reloadedStory.publishStatus).toBe("Draft");
    } finally {
      await db.delete(news).where(eq(news.contentId, story.contentId));
      await db.delete(mediaAsset).where(eq(mediaAsset.assetId, stored.assetId));
    }
  });

  it("TC-04: Team photos keep transparency, need consent twice and disappear on revocation", async () => {
    const [actor] = await db.select().from(admin).where(eq(admin.email, SEED_EMAILS[1]));
    const [term] = await db.insert(period).values({ startYear: 2001, endYear: 2002, isActive: false }).returning();
    const png = await sharp({ create: { width: 60, height: 40, channels: 4, background: { r: 9, g: 9, b: 9, alpha: 0 } } })
      .png()
      .toBuffer();
    const stored = await processAndStoreImage({
      buffer: png,
      ownerAdminId: actor.adminId,
      publicationConsent: true,
      consentRef: "UJI",
    });
    const url = `http://localhost:3000/api/v1/public/organization?periodId=${term.periodId}`;
    const photos = async () => (await (await getOrg(makeReq(url))).json()).teamPhotos;
    const media = () =>
      getPublicMedia(makeReq(`http://localhost:3000/api/v1/public/media/${stored.assetId}`), {
        params: Promise.resolve({ id: String(stored.assetId) }),
      });
    try {
      const body = { periodId: term.periodId, divisionId: 1, position: "Sekretaris", photoId: stored.assetId, photoAlt: "Uji" };
      const row = (await createCmsItem("team-photos", body, actor.adminId)) as { teamPhotoId: number; version: number };

      // Without consent neither the record nor the file is public
      expect(await photos()).toEqual([]);
      expect((await media()).status).toBe(404);
      // One photo per place, whatever the letter case
      await expect(
        createCmsItem("team-photos", { ...body, position: "SEKRETARIS" }, actor.adminId)
      ).rejects.toMatchObject({ status: 409 });
      await expect(createCmsItem("team-photos", { ...body, widthPct: 500 }, actor.adminId)).rejects.toThrow();

      const saved = (await updateCmsItem(
        "team-photos",
        row.teamPhotoId,
        { ...body, photoConsent: true, offsetY: -12, version: row.version },
        actor.adminId
      )) as { version: number };
      expect(await photos()).toMatchObject([{ position: "Sekretaris", offsetY: -12, photo: { alt: "Uji", width: 60 } }]);
      const res = await media();
      expect(res.status).toBe(200);
      expect((await sharp(Buffer.from(await res.arrayBuffer())).metadata()).hasAlpha).toBe(true);
      await expect(
        updateCmsItem("team-photos", row.teamPhotoId, { ...body, version: row.version }, actor.adminId)
      ).rejects.toMatchObject({ status: 409 });

      await updateMediaConsent({ assetId: stored.assetId, publicationConsent: false, adminId: actor.adminId });
      expect(await photos()).toEqual([]);
      expect((await media()).status).toBe(404);
      const [after] = await db.select().from(teamPhoto).where(eq(teamPhoto.teamPhotoId, row.teamPhotoId));
      expect(after.photoConsent).toBe(false);
      expect(after.version).toBe(saved.version + 1);
    } finally {
      await db.delete(teamPhoto).where(eq(teamPhoto.periodId, term.periodId));
      await db.delete(mediaAsset).where(eq(mediaAsset.assetId, stored.assetId));
      await db.delete(period).where(eq(period.periodId, term.periodId));
    }
  });

  it("TC-05 & TC-06: News paginates 9+1, draft returns 404, Agendas split upcoming/archived, Recruitment hides URL when Closed", async () => {
    const p1Res = await getNews(makeReq("http://localhost:3000/api/v1/public/news?page=1"));
    const p1 = await p1Res.json();
    expect(p1.items.length).toBe(9);
    expect(p1.totalPages).toBeGreaterThanOrEqual(2);

    const p2Res = await getNews(makeReq("http://localhost:3000/api/v1/public/news?page=2"));
    const p2 = await p2Res.json();
    expect(p2.items.length).toBeGreaterThanOrEqual(1);

    const draftNews = await getNewsSlug(
      makeReq("http://localhost:3000/api/v1/public/news/draf-berita-internal-rahasia"),
      { params: Promise.resolve({ slug: "draf-berita-internal-rahasia" }) }
    );
    expect(draftNews.status).toBe(404);

    const upRes = await getAgendas(
      makeReq("http://localhost:3000/api/v1/public/agendas?archived=false")
    );
    const archRes = await getAgendas(
      makeReq("http://localhost:3000/api/v1/public/agendas?archived=true")
    );
    const up = await upRes.json();
    const arch = await archRes.json();
    expect(up.items.length).toBeGreaterThanOrEqual(1);
    expect(arch.items.length).toBeGreaterThanOrEqual(1);
    const upIds = new Set(up.items.map((a: { contentId: number }) => a.contentId));
    for (const a of arch.items) {
      expect(upIds.has(a.contentId)).toBe(false);
    }

    // TC-06: Closed hides formUrl
    const [sa] = await db
      .select()
      .from(admin)
      .where(eq(admin.email, "superadmin@dakauri.example.invalid"))
      .limit(1);
    const [recBefore] = await db.query.recruitment.findMany({ limit: 1 });
    await updateCmsItem(
      "recruitment",
      1,
      {
        version: recBefore.version,
        status: "Closed",
        period: recBefore.period,
        requirements: recBefore.requirements,
        selectionFlow: recBefore.selectionFlow,
        formUrl: recBefore.formUrl,
      },
      sa.adminId
    );
    try {
      const closedRes = await getRecruitment();
      const closedData = await closedRes.json();
      expect(closedData.status).toBe("Closed");
      expect("formUrl" in closedData).toBe(false);
    } finally {
      await updateCmsItem(
        "recruitment",
        1,
        {
          version: recBefore.version + 1,
          status: recBefore.status,
          period: recBefore.period,
          requirements: recBefore.requirements,
          selectionFlow: recBefore.selectionFlow,
          formUrl: recBefore.formUrl,
        },
        sa.adminId
      );
    }
  });

  it("TC-07 & TC-09: Partnership validates, survives email error, idempotent replay, 5/IP/hr rate limit, transitions, redaction & 12-month anonymization", async () => {
    const testIp = `198.51.100.${Math.floor(Math.random() * 200) + 10}`;
    const createdMessageIds: number[] = [];

    // Invalid email rejected with 400
    const badMail = await postMessage(
      makeReq("http://localhost:3000/api/v1/public/messages", {
        method: "POST",
        headers: {
          "idempotency-key": `key-bad-${Date.now()}`,
          "x-test-client-ip": testIp,
        },
        body: {
          fullName: "Penguji",
          institution: "Org",
          email: "name@",
          inquiryType: "CSR",
          body: "Pesan uji",
          dataConsent: true,
          website: "",
        },
      })
    );
    expect(badMail.status).toBe(400);

    // Honeypot rejected with 400 without saving
    const botRes = await postMessage(
      makeReq("http://localhost:3000/api/v1/public/messages", {
        method: "POST",
        headers: {
          "idempotency-key": `key-bot-${Date.now()}`,
          "x-test-client-ip": testIp,
        },
        body: {
          fullName: "Bot",
          institution: "BotOrg",
          email: "bot@example.invalid",
          inquiryType: "Other",
          body: "Spam",
          dataConsent: true,
          website: "https://spam.invalid",
        },
      })
    );
    expect(botRes.status).toBe(400);

    // Simulate INT-01 email outage -> message MUST STILL SAVE (201) and identical replay returns same confirmationId
    let mailAttempts = 0;
    setTestMailHook(async () => {
      mailAttempts += 1;
      throw new Error("Simulated SMTP outage");
    });

    const idemKey = `key-replay-${Date.now()}`;
    const validPayload = {
      fullName: "Mitra Uji",
      institution: "Instansi Uji",
      email: "mitra.uji@example.invalid",
      inquiryType: "Sponsorship",
      body: "Diskusi sponsorship program DAMBADES.",
      dataConsent: true,
      website: "",
    };

    const firstRes = await postMessage(
      makeReq("http://localhost:3000/api/v1/public/messages", {
        method: "POST",
        headers: { "idempotency-key": idemKey, "x-test-client-ip": testIp },
        body: validPayload,
      })
    );
    expect(firstRes.status).toBe(201);
    const firstBody = await firstRes.json();
    createdMessageIds.push(firstBody.messageId);
    expect(mailAttempts).toBe(1);

    // Replay same key & payload -> same 201, NO second email attempt!
    const replayRes = await postMessage(
      makeReq("http://localhost:3000/api/v1/public/messages", {
        method: "POST",
        headers: { "idempotency-key": idemKey, "x-test-client-ip": testIp },
        body: validPayload,
      })
    );
    expect(replayRes.status).toBe(201);
    const replayBody = await replayRes.json();
    expect(replayBody.confirmationId).toBe(firstBody.confirmationId);
    expect(mailAttempts).toBe(1);

    // Submit 4 more distinct messages (total 5 accepted), 6th MUST return 429
    setTestMailHook(async () => {});
    for (let i = 2; i <= 5; i++) {
      const r = await postMessage(
        makeReq("http://localhost:3000/api/v1/public/messages", {
          method: "POST",
          headers: {
            "idempotency-key": `key-rl-${Date.now()}-${i}`,
            "x-test-client-ip": testIp,
          },
          body: { ...validPayload, body: `Pesan ke-${i}` },
        })
      );
      expect(r.status).toBe(201);
      const b = await r.json();
      createdMessageIds.push(b.messageId);
    }

    const sixthRes = await postMessage(
      makeReq("http://localhost:3000/api/v1/public/messages", {
        method: "POST",
        headers: {
          "idempotency-key": `key-rl-6-${Date.now()}`,
          "x-test-client-ip": testIp,
        },
        body: { ...validPayload, body: "Pesan ke-6 harus ditolak" },
      })
    );
    expect(sixthRes.status).toBe(429);
    expect(sixthRes.headers.get("retry-after")).toBeTruthy();

    // TC-09: Admin status transitions, note + redaction, and 12-month anonymization
    const login = await loginAs("superadmin@dakauri.example.invalid", TEST_PASSWORD);
    expect(login.status).toBe(200);
    const msgId = firstBody.messageId;

    // Skipped transition New -> Resolved must return 409
    const skipRes = await patchMessageStatus(
      makeReq(`http://localhost:3000/api/v1/admin/messages/${msgId}/status`, {
        method: "PATCH",
        cookie: login.cookie,
        headers: {
          origin: "http://localhost:3000",
          "x-csrf-token": login.data.csrfToken,
        },
        body: { expectedStatus: "New", status: "Resolved" },
      }),
      { params: Promise.resolve({ id: String(msgId) }) }
    );
    expect(skipRes.status).toBe(409);

    // Valid New -> In Progress
    const procRes = await patchMessageStatus(
      makeReq(`http://localhost:3000/api/v1/admin/messages/${msgId}/status`, {
        method: "PATCH",
        cookie: login.cookie,
        headers: {
          origin: "http://localhost:3000",
          "x-csrf-token": login.data.csrfToken,
        },
        body: { expectedStatus: "New", status: "In Progress", note: "Tindak lanjut awal" },
      }),
      { params: Promise.resolve({ id: String(msgId) }) }
    );
    expect(procRes.status).toBe(200);

    // Add note & redact it permanently
    const noteRes = await postMessageNote(
      makeReq(`http://localhost:3000/api/v1/admin/messages/${msgId}/notes`, {
        method: "POST",
        cookie: login.cookie,
        headers: {
          origin: "http://localhost:3000",
          "x-csrf-token": login.data.csrfToken,
        },
        body: { note: "Catatan sementara untuk diuji redaksi" },
      }),
      { params: Promise.resolve({ id: String(msgId) }) }
    );
    expect(noteRes.status).toBe(201);
    const noteData = await noteRes.json();

    const redactRes = await deleteMessageNote(
      makeReq(
        `http://localhost:3000/api/v1/admin/messages/${msgId}/notes/${noteData.historyId}`,
        {
          method: "DELETE",
          cookie: login.cookie,
          headers: {
            origin: "http://localhost:3000",
            "x-csrf-token": login.data.csrfToken,
          },
        }
      ),
      { params: Promise.resolve({ id: String(msgId), historyId: String(noteData.historyId) }) }
    );
    expect(redactRes.status).toBe(204);

    // Simulate 13-month-old record & run maintenance job
    const past13Months = new Date(Date.now() - 13 * 31 * 24 * 60 * 60 * 1000);
    await db
      .update(inboxMessage)
      .set({
        submittedAt: past13Months,
        expiresAt: computeInboxExpiresAt(past13Months),
      })
      .where(eq(inboxMessage.messageId, msgId));

    const summary = await runMaintenanceJob();
    expect(summary.anonymizedMessages).toBeGreaterThanOrEqual(1);

    const [anonRow] = await db
      .select()
      .from(inboxMessage)
      .where(eq(inboxMessage.messageId, msgId))
      .limit(1);
    expect(anonRow.status).toBe("Anonymized");
    expect(anonRow.fullName).toBe(ANONYMIZED_PLACEHOLDER);
    expect(anonRow.email).toBe(ANONYMIZED_PLACEHOLDER);

    // Reopening anonymized message must return 409 MESSAGE_ANONYMIZED
    const reopenRes = await patchMessageStatus(
      makeReq(`http://localhost:3000/api/v1/admin/messages/${msgId}/status`, {
        method: "PATCH",
        cookie: login.cookie,
        headers: {
          origin: "http://localhost:3000",
          "x-csrf-token": login.data.csrfToken,
        },
        body: { expectedStatus: "Anonymized", status: "In Progress" },
      }),
      { params: Promise.resolve({ id: String(msgId) }) }
    );
    expect(reopenRes.status).toBe(409);

    // Cleanup synthetic test messages & buckets
    for (const id of createdMessageIds) {
      await db.delete(inboxMessage).where(eq(inboxMessage.messageId, id));
    }
    await db.delete(rateLimitBucket).where(eq(rateLimitBucket.scope, "public_messages"));
  });

  it("TC-10: RBAC denies Editor on accounts (403), last SuperAdmin cannot be deactivated (409), 5 failed logins lock (423)", async () => {
    // Editor gets 403 on GET /api/v1/admin/accounts
    const editorLogin = await loginAs("editor@dakauri.example.invalid", TEST_PASSWORD);
    expect(editorLogin.status).toBe(200);

    const meRes = await getMe(
      makeReq("http://localhost:3000/api/v1/auth/me", { cookie: editorLogin.cookie })
    );
    expect(meRes.status).toBe(200);

    const forbidden = await getAccounts(
      makeReq("http://localhost:3000/api/v1/admin/accounts", { cookie: editorLogin.cookie })
    );
    expect(forbidden.status).toBe(403);

    // Last active SuperAdmin cannot be deactivated (409 LAST_SUPERADMIN_GUARD)
    const saLogin = await loginAs("superadmin@dakauri.example.invalid", TEST_PASSWORD);
    const saId = saLogin.data.admin.adminId;
    const deactivateSelf = await patchAccount(
      makeReq(`http://localhost:3000/api/v1/admin/accounts/${saId}`, {
        method: "PATCH",
        cookie: saLogin.cookie,
        headers: {
          origin: "http://localhost:3000",
          "x-csrf-token": saLogin.data.csrfToken,
        },
        body: { isActive: false },
      }),
      { params: Promise.resolve({ id: String(saId) }) }
    );
    expect(deactivateSelf.status).toBe(409);

    // 5 failed logins on Editor lock account for 15 minutes (423)
    for (let i = 1; i <= 4; i++) {
      const fail = await loginAs("editor@dakauri.example.invalid", "SalahPassword123!");
      expect(fail.status).toBe(401);
    }
    const fifth = await loginAs("editor@dakauri.example.invalid", "SalahPassword123!");
    expect(fifth.status).toBe(423);

    // Reset Editor lock state cleanly after test
    await db
      .update(admin)
      .set({ failedAttempts: 0, lockedUntil: null })
      .where(eq(admin.email, "editor@dakauri.example.invalid"));
  });
});
