import "@/lib/loadEnv";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import { eq } from "drizzle-orm";
import { db, pgClient } from "@/db";
import {
  admin,
  agenda,
  album,
  division,
  downloadFile,
  impactMetric,
  inboxMessage,
  mediaAsset,
  news,
  officer,
  period,
  photo,
  profile,
  program,
  progressNote,
  recruitment,
  siteSettings,
  statusHistory,
} from "@/db/schema";
import { computeInboxExpiresAt } from "@/jobs/anonymizeMessages";
import { resolvePrivateStoragePath } from "@/lib/media/pipeline";
import { hashPassword, hashSubmissionKey, sha256Hex } from "@/lib/security/crypto";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function createSeedWebp(
  storageKey: string,
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string
): Promise<{ sizeBytes: number; width: number; height: number }> {
  const safeTitle = escapeXml(title);
  const safeSubtitle = escapeXml(subtitle);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1280" viewBox="0 0 1920 1280">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgHex}"/>
        <stop offset="55%" stop-color="#064532"/>
        <stop offset="100%" stop-color="#032D22"/>
      </linearGradient>
      <radialGradient id="sun" cx="76%" cy="28%" r="48%">
        <stop offset="0%" stop-color="#E8FAF1" stop-opacity="0.34"/>
        <stop offset="48%" stop-color="#B9EF98" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#032D22" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="hill1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1E8A5E" stop-opacity="0.46"/>
        <stop offset="100%" stop-color="#032D22" stop-opacity="0.82"/>
      </linearGradient>
      <linearGradient id="hill2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0C6B47" stop-opacity="0.62"/>
        <stop offset="100%" stop-color="#021F18" stop-opacity="0.94"/>
      </linearGradient>
      <radialGradient id="orb" cx="32%" cy="26%" r="72%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
        <stop offset="35%" stop-color="#B9EF98" stop-opacity="0.55"/>
        <stop offset="78%" stop-color="#087749" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#032D22" stop-opacity="0.88"/>
      </radialGradient>
    </defs>
    <rect width="1920" height="1280" fill="url(#bg)"/>
    <rect width="1920" height="1280" fill="url(#sun)"/>
    <path d="M0 840 Q420 650 860 760 T1920 710 L1920 1280 L0 1280 Z" fill="url(#hill1)"/>
    <path d="M0 950 Q520 780 1080 890 T1920 840 L1920 1280 L0 1280 Z" fill="url(#hill2)"/>
    <g stroke="#E8FAF1" stroke-opacity="0.22" fill="none" stroke-width="2.5">
      <path d="M0 880 Q460 730 960 840 T1920 790"/>
      <path d="M0 970 Q540 840 1080 940 T1920 900"/>
      <ellipse cx="1430" cy="490" rx="340" ry="170" transform="rotate(-14 1430 490)" stroke-dasharray="10 12"/>
    </g>
    <g transform="translate(1275 300)" stroke="#E8FAF1" stroke-opacity="0.45" fill="none" stroke-width="3">
      <path d="M40 180 L240 60 L440 180 Z" fill="#E8FAF1" fill-opacity="0.08"/>
      <path d="M90 180 L240 94 L390 180" stroke="#B9EF98" stroke-opacity="0.65"/>
      <rect x="85" y="180" width="310" height="240" rx="14" fill="#032D22" fill-opacity="0.35"/>
      <line x1="165" y1="180" x2="165" y2="420"/>
      <line x1="315" y1="180" x2="315" y2="420"/>
      <rect x="200" y="255" width="80" height="165" rx="8" fill="#B9EF98" fill-opacity="0.16"/>
      <circle cx="240" cy="60" r="14" fill="${accentHex}" stroke="#FFFFFF" stroke-width="3"/>
    </g>
    <circle cx="1675" cy="225" r="56" fill="url(#orb)" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="2"/>
    <circle cx="1220" cy="660" r="28" fill="url(#orb)" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2"/>
    <rect x="132" y="196" width="118" height="11" rx="5.5" fill="#B9EF98"/>
    <text x="132" y="340" fill="#FFFFFF" font-family="sans-serif" font-size="62" font-weight="700" letter-spacing="-1.2">${safeTitle}</text>
    <text x="132" y="422" fill="#E8FAF1" font-family="sans-serif" font-size="34" opacity="0.92">${safeSubtitle}</text>
    <rect x="132" y="1084" width="870" height="64" rx="32" fill="#032D22" fill-opacity="0.68" stroke="#E8FAF1" stroke-opacity="0.30"/>
    <text x="172" y="1125" fill="#E8FAF1" font-family="sans-serif" font-size="24" opacity="0.92">UKM DAKAURI · Universitas Pembangunan Jaya (Ilustrasi Sintetis Dev)</text>
  </svg>`;

  const buf = await sharp(Buffer.from(svg)).webp({ quality: 90 }).toBuffer();
  const dest = resolvePrivateStoragePath(storageKey);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, buf);
  return { sizeBytes: buf.length, width: 1920, height: 1280 };
}

/** A neutral silhouette, so sample officers never look like a real person. */
async function createSeedPortrait(storageKey: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="860" height="1000" viewBox="0 0 86 100">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3f9d77"/><stop offset="1" stop-color="#0a4a39"/></linearGradient></defs>
    <rect width="86" height="100" fill="url(#g)"/>
    <circle cx="43" cy="43" r="16.5" fill="#e8faf1"/>
    <path d="M10 100C10 78 24 66 43 66S76 78 76 100Z" fill="#cfe9dc"/>
  </svg>`;
  const buf = await sharp(Buffer.from(svg)).webp({ quality: 90 }).toBuffer();
  const dest = resolvePrivateStoragePath(storageKey);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, buf);
  return { sizeBytes: buf.length, width: 860, height: 1000 };
}

async function createSeedPdf(storageKey: string): Promise<number> {
  const pdfContent = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 120 >> stream
BT /F1 18 Tf 72 720 Td (Company Profile UKM DAKAURI UPJ - Contoh Pengembangan) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000117 00000 n 
0000000240 00000 n 
0000000410 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
480
%%EOF
`;
  const buf = Buffer.from(pdfContent, "utf8");
  const dest = resolvePrivateStoragePath(storageKey);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, buf);
  return buf.length;
}

const LOCAL_DB_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1", ""]);

/** Seed data is fictional and creates login accounts, so it must never reach a shared or live database. */
function assertSeedAllowed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Seed ditolak: NODE_ENV=production. Pakai npm run admin:bootstrap untuk admin pertama.");
  }
  const raw = process.env.DATABASE_URL;
  if (!raw) return;
  let host: string;
  try {
    host = new URL(raw).hostname;
  } catch {
    throw new Error("Seed ditolak: DATABASE_URL tidak valid.");
  }
  if (!LOCAL_DB_HOSTS.has(host) && process.env.ALLOW_REMOTE_SEED !== "true") {
    throw new Error(
      `Seed ditolak: basis data "${host}" bukan lokal. Isi ALLOW_REMOTE_SEED=true hanya untuk staging kosong.`
    );
  }
}

function devPassword(envName: string): string {
  const fromEnv = process.env[envName]?.trim();
  if (!fromEnv) return crypto.randomBytes(12).toString("base64url");
  if (fromEnv.length < 10) throw new Error(`${envName} minimal 10 karakter.`);
  return fromEnv;
}

async function seed() {
  assertSeedAllowed();
  const now = new Date();
  const newAccounts: string[] = [];
  console.log("Memulai seed data sintetis UKM DAKAURI ke PostgreSQL...");

  // 1. Seed dev SuperAdmin & Editor (synthetic credentials for local dev only)
  const superEmail = "superadmin@dakauri.example.invalid";
  const editorEmail = "editor@dakauri.example.invalid";

  let [superAdmin] = await db.select().from(admin).where(eq(admin.email, superEmail)).limit(1);
  if (!superAdmin) {
    const password = devPassword("SEED_SUPERADMIN_PASSWORD");
    const [created] = await db
      .insert(admin)
      .values({
        name: "Pengurus Inti Contoh",
        email: superEmail,
        passwordHash: await hashPassword(password),
        role: "SuperAdmin",
        isActive: true,
        invitedAt: now,
        activatedAt: now,
      })
      .returning();
    superAdmin = created;
    newAccounts.push(`- SuperAdmin: ${superEmail} / ${password}`);
  }

  let [editorAdmin] = await db.select().from(admin).where(eq(admin.email, editorEmail)).limit(1);
  if (!editorAdmin) {
    const password = devPassword("SEED_EDITOR_PASSWORD");
    const [created] = await db
      .insert(admin)
      .values({
        name: "Editor Konten Contoh",
        email: editorEmail,
        passwordHash: await hashPassword(password),
        role: "Editor",
        isActive: true,
        invitedAt: now,
        activatedAt: now,
      })
      .returning();
    editorAdmin = created;
    newAccounts.push(`- Editor:     ${editorEmail} / ${password}`);
  }

  const adminId = superAdmin.adminId;

  // 2. Seed synthetic media assets (images & company profile PDF)
  async function ensureImageAsset(
    key: string,
    title: string,
    subtitle: string,
    bg: string,
    accent: string,
    consented: boolean,
    consentRef: string | null
  ) {
    const [existing] = await db
      .select()
      .from(mediaAsset)
      .where(eq(mediaAsset.storageKey, key))
      .limit(1);
    const meta = key.startsWith("img/seed-officer")
      ? await createSeedPortrait(key)
      : await createSeedWebp(key, title, subtitle, bg, accent);
    if (existing) {
      await db
        .update(mediaAsset)
        .set({ sizeBytes: meta.sizeBytes, width: meta.width, height: meta.height })
        .where(eq(mediaAsset.assetId, existing.assetId));
      return { ...existing, sizeBytes: meta.sizeBytes, width: meta.width, height: meta.height };
    }
    const [created] = await db
      .insert(mediaAsset)
      .values({
        storageKey: key,
        kind: "Image",
        sizeBytes: meta.sizeBytes,
        width: meta.width,
        height: meta.height,
        state: "Ready",
        publicationConsent: consented,
        consentRef,
        ownerAdminId: adminId,
      })
      .returning();
    return created;
  }

  const assetPhp2d = await ensureImageAsset(
    "img/seed-php2d-2020.webp",
    "PHP2D 2020 · Desa Sukaresmi",
    "Pemberdayaan ruang belajar & sanitasi warga Cianjur",
    "#134E4A",
    "#C87A19",
    true,
    "REF-IZIN-SEED-001"
  );
  const assetDambades24 = await ensureImageAsset(
    "img/seed-dambades-2024.webp",
    "DAMBADES 2024 · Renovasi Madrasah",
    "Pembangunan plafon ruang kelas & kelas literasi anak",
    "#14532D",
    "#C87A19",
    true,
    "REF-IZIN-SEED-002"
  );
  const assetDambades25 = await ensureImageAsset(
    "img/seed-dambades-2025.webp",
    "DAMBADES 2025 · Ruang Komunitas",
    "Pendampingan infrastruktur partisipatif & edukasi desa",
    "#0F4C5C",
    "#C87A19",
    true,
    "REF-IZIN-SEED-003"
  );
  const assetNews = await ensureImageAsset(
    "img/seed-news-general.webp",
    "Kabar Lapangan UKM DAKAURI",
    "Dokumentasi kegiatan pengabdian mahasiswa UPJ",
    "#1B4332",
    "#C87A19",
    true,
    "REF-IZIN-SEED-004"
  );
  const assetOfficerConsented = await ensureImageAsset(
    "img/seed-officer-1.webp",
    "Potret Pengurus Berizin",
    "Pengurus UKM DAKAURI UPJ",
    "#1E3A34",
    "#C87A19",
    true,
    "REF-IZIN-SEED-005"
  );
  const assetOfficerDenied = await ensureImageAsset(
    "img/seed-officer-denied.webp",
    "Potret Tanpa Izin",
    "Tidak boleh tampil di publik",
    "#334155",
    "#C87A19",
    false,
    null
  );

  let [pdfAsset] = await db
    .select()
    .from(mediaAsset)
    .where(eq(mediaAsset.storageKey, "pdf/seed-company-profile.pdf"))
    .limit(1);
  const pdfSize = await createSeedPdf("pdf/seed-company-profile.pdf");
  if (!pdfAsset) {
    const [created] = await db
      .insert(mediaAsset)
      .values({
        storageKey: "pdf/seed-company-profile.pdf",
        kind: "PDF",
        sizeBytes: pdfSize,
        state: "Ready",
        publicationConsent: true,
        consentRef: "REF-PDF-SEED-001",
        ownerAdminId: adminId,
      })
      .returning();
    pdfAsset = created;
  }

  // 3. Profile singleton
  const [existingProfile] = await db.select().from(profile).where(eq(profile.id, 1)).limit(1);
  if (!existingProfile) {
    await db.insert(profile).values({
      id: 1,
      organizationName: "UKM DAKAURI — Universitas Pembangunan Jaya",
      slogan: "Dari Kami Untuk Negeri: Merancang Ruang, Membangun Harapan Bersama Desa.",
      history:
        "UKM DAKAURI (Dari Kami Untuk Negeri) lahir dari semangat mahasiswa Universitas Pembangunan Jaya untuk membawa ilmu lintas disiplin langsung ke tengah masyarakat desa. Berawal dari inisiatif sosial dan arsitektur kerakyatan, DAKAURI tumbuh menjadi wadah pengabdian berkelanjutan melalui program hibah nasional PHP2D 2020 hingga program tahunan Dakauri Membangun Desa (DAMBADES).",
      vision:
        "Menjadi unit kegiatan mahasiswa pengabdian masyarakat yang berdampak terukur, transparan, dan berkelanjutan bagi pemberdayaan desa di Indonesia.",
      mission: [
        "Merancang dan melaksanakan program pemberdayaan fisik maupun edukatif secara partisipatif bersama warga desa.",
        "Mengukur dan mendokumentasikan setiap capaian dampak sosial dengan sumber data yang dapat dipertanggungjawabkan.",
        "Membangun jejaring kemitraan terbuka dengan akademisi, mitra CSR, donatur, dan komunitas lokal.",
        "Menumbuhkan kepemimpinan sosial mahasiswa UPJ yang menjunjung etika, empati, dan pelindungan data warga.",
      ],
      values: [
        "Gotong Royong Partisipatif",
        "Kejujuran & Akuntabilitas Data",
        "Keberlanjutan Ruang & Ekosistem",
        "Empati & Martabat Warga",
        "Kolaborasi Lintas Disiplin",
      ],
      version: 1,
      updatedByAdminId: adminId,
    });
  }

  // 4. Periods (2024/2025 archive + 2025/2026 active)
  async function ensurePeriod(startYear: number, endYear: number, isActive: boolean) {
    const all = await db.select().from(period);
    const found = all.find((p) => p.startYear === startYear && p.endYear === endYear);
    if (found) return found;
    const [created] = await db
      .insert(period)
      .values({ startYear, endYear, isActive, version: 1, updatedByAdminId: adminId })
      .returning();
    return created;
  }
  const periodPrev = await ensurePeriod(2024, 2025, false);
  const periodCurr = await ensurePeriod(2025, 2026, true);

  // 5. Divisions
  async function ensureDivision(name: string, description: string, displayOrder: number) {
    const [found] = await db.select().from(division).where(eq(division.name, name)).limit(1);
    if (found) return found;
    const [created] = await db
      .insert(division)
      .values({ name, description, displayOrder, version: 1, updatedByAdminId: adminId })
      .returning();
    return created;
  }
  // The brackets hold the short name that Tentang kami shows in large type
  const divBph = await ensureDivision(
    "Badan Pengurus Harian (BPH)",
    "Mengarahkan strategi organisasi, tata kelola dan kesinambungan antarperiode.",
    1
  );
  const divKwu = await ensureDivision(
    "Kewirausahaan (KWU)",
    "Mengelola usaha dan penggalangan dana untuk kegiatan DAKAURI.",
    2
  );
  const divSosmas = await ensureDivision(
    "Sosial Masyarakat (Sosmas)",
    "Merancang dan menjalankan program pengabdian bersama warga desa.",
    3
  );
  const divPsdm = await ensureDivision(
    "Pengembangan Sumber Daya Mahasiswa (PSDM)",
    "Merekrut, melatih dan menjaga kekompakan anggota.",
    4
  );
  const divKominfo = await ensureDivision(
    "Komunikasi dan Informasi (Kominfo)",
    "Mengelola media, dokumentasi dan kabar kegiatan.",
    5
  );

  // 6. Officers across both periods (with explicit photoConsent = true and false!)
  const existingOfficers = await db.select().from(officer);
  if (existingOfficers.length === 0) {
    await db.insert(officer).values([
      {
        periodId: periodCurr.periodId,
        divisionId: divBph.divisionId,
        name: "Raka Pratama (Contoh)",
        position: "Ketua Umum",
        photoId: assetOfficerConsented.assetId,
        photoAlt: "Potret Raka Pratama, Ketua Umum UKM DAKAURI periode 2025/2026",
        photoConsent: true,
        updatedByAdminId: adminId,
      },
      {
        periodId: periodCurr.periodId,
        divisionId: divBph.divisionId,
        name: "Nadia Kusuma (Contoh)",
        position: "Sekretaris Umum",
        photoId: assetOfficerDenied.assetId,
        photoAlt: "Potret tidak disetujui",
        photoConsent: false,
        updatedByAdminId: adminId,
      },
      {
        periodId: periodCurr.periodId,
        divisionId: divSosmas.divisionId,
        name: "Dimas Saputra (Contoh)",
        position: "Kepala Divisi Sosmas",
        photoId: assetOfficerConsented.assetId,
        photoAlt: "Potret Dimas Saputra, Kepala Divisi Sosmas",
        photoConsent: true,
        updatedByAdminId: adminId,
      },
      {
        periodId: periodCurr.periodId,
        divisionId: divPsdm.divisionId,
        name: "Siti Rahmawati (Contoh)",
        position: "Kepala Divisi PSDM",
        photoId: null,
        photoAlt: null,
        photoConsent: false,
        updatedByAdminId: adminId,
      },
      {
        periodId: periodCurr.periodId,
        divisionId: divKominfo.divisionId,
        name: "Fajar Hidayat (Contoh)",
        position: "Kepala Divisi Kominfo",
        photoId: assetOfficerConsented.assetId,
        photoAlt: "Potret Fajar Hidayat, Kepala Divisi Kominfo",
        photoConsent: true,
        updatedByAdminId: adminId,
      },
      {
        periodId: periodPrev.periodId,
        divisionId: divBph.divisionId,
        name: "Bima Mahendra (Contoh)",
        position: "Ketua Umum 2024/2025",
        photoId: assetOfficerConsented.assetId,
        photoAlt: "Potret Bima Mahendra, Ketua Umum periode 2024/2025",
        photoConsent: true,
        updatedByAdminId: adminId,
      },
      {
        periodId: periodPrev.periodId,
        divisionId: divSosmas.divisionId,
        name: "Laras Wulandari (Contoh)",
        position: "Koordinator DAMBADES 2024",
        photoId: null,
        photoAlt: null,
        photoConsent: false,
        updatedByAdminId: adminId,
      },
      // Placeholders until the officers enter real names and portraits in the CMS
      ...[
        { div: divKwu, positions: ["Kepala Divisi KWU", "Wakil Kepala Divisi", "Anggota", "Anggota"] },
        { div: divSosmas, positions: ["Wakil Kepala Divisi", "Anggota", "Anggota"] },
        { div: divPsdm, positions: ["Wakil Kepala Divisi", "Anggota", "Anggota"] },
        { div: divKominfo, positions: ["Wakil Kepala Divisi", "Anggota", "Anggota"] },
      ].flatMap(({ div, positions }) =>
        positions.map((position) => ({
          periodId: periodCurr.periodId,
          divisionId: div.divisionId,
          name: "Nama Pengurus (Contoh)",
          position,
          photoConsent: false,
          updatedByAdminId: adminId,
        }))
      ),
    ]);
  }

  // 7. Programs (3 Featured: PHP2D 2020, DAMBADES 2024, DAMBADES 2025 + 2 Regular + 1 Draft)
  const existingPrograms = await db.select().from(program);
  let pPhp2dId: number;
  let pDambades24Id: number;
  let pDambades25Id: number;

  if (existingPrograms.length === 0) {
    const inserted = await db
      .insert(program)
      .values([
        {
          title: "PHP2D 2020: Pemberdayaan Kampung Surupan",
          slug: "php2d-2020-kampung-surupan",
          publishStatus: "Published",
          divisionId: divSosmas.divisionId,
          year: 2020,
          location: "Kampung Surupan, Desa Sukaresmi, Cianjur",
          startDate: "2020-08-10",
          endDate: "2020-11-30",
          status: "Completed",
          isFeatured: true,
          coverImageId: assetPhp2d.assetId,
          coverAlt: "Ilustrasi kegiatan PHP2D 2020 UKM DAKAURI di Kampung Surupan Cianjur",
          description:
            "Program hibah Kemendikbudristek untuk menata fasilitas publik desa, edukasi lingkungan, dan penguatan kapasitas karang taruna lokal.",
          problemStatement:
            "Akses ruang belajar bersama dan pengelolaan kebersihan lingkungan di Kampung Surupan membutuhkan penataan fisik sederhana yang mudah dirawat mandiri oleh warga.",
          activities:
            "Pemetaan partisipatif bersama perangkat desa, pembangunan pojok baca berbahan kayu lokal, pelatihan pengelolaan sampah rumah tangga, serta serah terima pengelolaan kepada pemuda setempat.",
          updatedByAdminId: adminId,
        },
        {
          title: "DAMBADES 2024: Renovasi Ruang Belajar Madrasah",
          slug: "dambades-2024-renovasi-madrasah",
          publishStatus: "Published",
          divisionId: divSosmas.divisionId,
          year: 2024,
          location: "Desa Binaan Banten (Contoh Lokasi)",
          startDate: "2024-06-15",
          endDate: "2024-08-25",
          status: "Completed",
          isFeatured: true,
          coverImageId: assetDambades24.assetId,
          coverAlt: "Ilustrasi pembangunan plafon ruang kelas madrasah pada DAMBADES 2024",
          description:
            "Program pengabdian tahunan Dakauri Membangun Desa 2024 yang berfokus pada perbaikan plafon ruang kelas madrasah dan kelas literasi kreatif.",
          problemStatement:
            "Tiga ruang kelas madrasah mengalami kerusakan plafon dan pencahayaan kurang memadai sehingga mengganggu kenyamanan belajar anak-anak saat hujan maupun siang terik.",
          activities:
            "Survei struktur atap, penggalangan material bersama mitra, pemasangan plafon dan ventilasi silang bersama warga, serta 12 sesi pendampingan belajar kreatif.",
          updatedByAdminId: adminId,
        },
        {
          title: "DAMBADES 2025: Paviliun Literasi & Sanitasi Desa",
          slug: "dambades-2025-paviliun-literasi",
          publishStatus: "Published",
          divisionId: divSosmas.divisionId,
          year: 2025,
          location: "Desa Binaan Jawa Barat (Contoh Lokasi)",
          startDate: "2025-05-01",
          endDate: "2025-09-20",
          status: "In Progress",
          isFeatured: true,
          coverImageId: assetDambades25.assetId,
          coverAlt: "Ilustrasi desain paviliun literasi kayu modular pada DAMBADES 2025",
          description:
            "Pengembangan ruang baca komunitas modular dan fasilitas cuci tangan layak anak berbasis gotong royong mahasiswa dan warga desa.",
          problemStatement:
            "Anak usia sekolah dasar di dusun mitra belum memiliki ruang baca komunal yang teduh dan sarana sanitasi air bersih yang terpisah dari area bermain.",
          activities:
            "Lokakarya desain bersama warga, fabrikasi modul kayu knock-down, pembangunan titik cuci tangan higienis, dan pengadaan 450 buku bacaan anak.",
          updatedByAdminId: adminId,
        },
        {
          title: "Kelas Literasi Akhir Pekan 2025",
          slug: "kelas-literasi-akhir-pekan-2025",
          publishStatus: "Published",
          divisionId: divSosmas.divisionId,
          year: 2025,
          location: "Tangerang Selatan & Sekitarnya",
          startDate: "2025-03-08",
          endDate: null,
          status: "In Progress",
          isFeatured: false,
          coverImageId: assetNews.assetId,
          coverAlt: "Ilustrasi kegiatan kelas literasi akhir pekan UKM DAKAURI",
          description:
            "Pendampingan membaca, bercerita, dan lokakarya seni ramah anak setiap akhir pekan bersama relawan mahasiswa UPJ.",
          problemStatement: null,
          activities: null,
          updatedByAdminId: adminId,
        },
        {
          title: "Survei Pemetaan Desa Mitra 2026",
          slug: "survei-pemetaan-desa-mitra-2026",
          publishStatus: "Published",
          divisionId: divSosmas.divisionId,
          year: 2026,
          location: "Kabupaten Lebak & Bogor (Kandidat)",
          startDate: "2026-02-01",
          endDate: "2026-04-30",
          status: "Planned",
          isFeatured: false,
          coverImageId: null,
          coverAlt: null,
          description:
            "Tahap identifikasi kebutuhan infrastruktur sosial dan kesediaan kolaborasi pemerintah desa untuk siklus DAMBADES 2026.",
          problemStatement: null,
          activities: null,
          updatedByAdminId: adminId,
        },
        {
          title: "Rancangan Draf Program Internal (Belum Terbit)",
          slug: "draf-program-internal-2026",
          publishStatus: "Draft",
          divisionId: divKominfo.divisionId,
          year: 2026,
          location: "Kampus UPJ Bintaro",
          startDate: "2026-07-01",
          endDate: null,
          status: "Planned",
          isFeatured: false,
          coverImageId: null,
          coverAlt: null,
          description: "Program masih berstatus draf dan tidak boleh muncul pada rute publik.",
          problemStatement: null,
          activities: null,
          updatedByAdminId: adminId,
        },
      ])
      .returning();

    pPhp2dId = inserted[0].contentId;
    pDambades24Id = inserted[1].contentId;
    pDambades25Id = inserted[2].contentId;

    await db.insert(progressNote).values([
      {
        programId: pDambades25Id,
        date: "2025-08-18",
        body: "Struktur rangka utama paviliun literasi selesai terpasang bersama 24 warga lokal dan tim teknis mahasiswa.",
        updatedByAdminId: adminId,
      },
      {
        programId: pDambades25Id,
        date: "2025-07-12",
        body: "Pengadaan bahan kayu lokal bersertifikat dan peletakan fondasi tapak selesai sesuai gambar kerja.",
        updatedByAdminId: adminId,
      },
      {
        programId: pDambades24Id,
        date: "2024-08-22",
        body: "Serah terima resmi tiga ruang kelas madrasah yang telah direnovasi kepada pengurus yayasan dan tokoh warga.",
        updatedByAdminId: adminId,
      },
    ]);

    await db.insert(impactMetric).values([
      // PHP2D 2020 (3 sourced metrics)
      {
        programId: pPhp2dId,
        metricName: "Warga Penerima Manfaat Langsung",
        value: "180",
        unit: "jiwa",
        year: 2020,
        dataSource: "Laporan Akhir PHP2D UKM DAKAURI 2020 (Data Sintetis Dev)",
        updatedByAdminId: adminId,
      },
      {
        programId: pPhp2dId,
        metricName: "Titik Fasilitas Publik Ditata",
        value: "4",
        unit: "titik",
        year: 2020,
        dataSource: "Berita Acara Serah Terima Desa Sukaresmi 2020 (Data Sintetis Dev)",
        updatedByAdminId: adminId,
      },
      {
        programId: pPhp2dId,
        metricName: "Relawan Mahasiswa Terlibat",
        value: "28",
        unit: "mahasiswa",
        year: 2020,
        dataSource: "Daftar Hadir Tim Pelaksana PHP2D 2020 (Data Sintetis Dev)",
        updatedByAdminId: adminId,
      },
      // DAMBADES 2024 (3 sourced metrics)
      {
        programId: pDambades24Id,
        metricName: "Ruang Kelas Madrasah Direnovasi",
        value: "3",
        unit: "ruang kelas",
        year: 2024,
        dataSource: "Laporan Pertanggungjawaban DAMBADES 2024 (Data Sintetis Dev)",
        updatedByAdminId: adminId,
      },
      {
        programId: pDambades24Id,
        metricName: "Siswa Peserta Kelas Literasi",
        value: "95",
        unit: "anak",
        year: 2024,
        dataSource: "Presensi Divisi Edukasi DAMBADES 2024 (Data Sintetis Dev)",
        updatedByAdminId: adminId,
      },
      {
        programId: pDambades24Id,
        metricName: "Jam Kerja Bakti Kolaboratif",
        value: "640",
        unit: "jam-orang",
        year: 2024,
        dataSource: "Logbook Lapangan DAMBADES 2024 (Data Sintetis Dev)",
        updatedByAdminId: adminId,
      },
      // DAMBADES 2025 (3 sourced metrics)
      {
        programId: pDambades25Id,
        metricName: "Koleksi Buku Bacaan Tersalurkan",
        value: "450",
        unit: "eksemplar",
        year: 2025,
        dataSource: "Inventaris Donasi Buku DAMBADES 2025 (Data Sintetis Dev)",
        updatedByAdminId: adminId,
      },
      {
        programId: pDambades25Id,
        metricName: "Unit Sarana Sanitasi Layak Anak",
        value: "2",
        unit: "unit",
        year: 2025,
        dataSource: "Laporan Progres Konstruksi DAMBADES 2025 (Data Sintetis Dev)",
        updatedByAdminId: adminId,
      },
      {
        programId: pDambades25Id,
        metricName: "Relawan Lintas Prodi UPJ",
        value: "42",
        unit: "mahasiswa",
        year: 2025,
        dataSource: "Registrasi Panitia DAMBADES 2025 (Data Sintetis Dev)",
        updatedByAdminId: adminId,
      },
    ]);
  } else {
    pPhp2dId = existingPrograms[0].contentId;
    pDambades24Id = existingPrograms[1]?.contentId ?? pPhp2dId;
    pDambades25Id = existingPrograms[2]?.contentId ?? pPhp2dId;
  }

  // 8. Albums & Photos
  const existingAlbums = await db.select().from(album);
  if (existingAlbums.length === 0) {
    const [alb1, alb2] = await db
      .insert(album)
      .values([
        {
          programId: pDambades25Id,
          activityName: "Dokumentasi Konstruksi Paviliun DAMBADES 2025",
          activityDate: "2025-08-18",
          publishStatus: "Published",
          updatedByAdminId: adminId,
        },
        {
          programId: pDambades24Id,
          activityName: "Serah Terima Renovasi Madrasah DAMBADES 2024",
          activityDate: "2024-08-22",
          publishStatus: "Published",
          updatedByAdminId: adminId,
        },
      ])
      .returning();

    await db.insert(photo).values([
      {
        albumId: alb1.albumId,
        assetId: assetDambades25.assetId,
        caption: "Pemasangan modul rangka kayu paviliun baca bersama warga.",
        altText: "Mahasiswa dan warga bergotong royong merakit rangka kayu paviliun literasi",
        publicationConsent: true,
        updatedByAdminId: adminId,
      },
      {
        albumId: alb1.albumId,
        assetId: assetNews.assetId,
        caption: "Sesi diskusi desain ruang bersama tokoh masyarakat setempat.",
        altText: "Diskusi pemetaan kebutuhan ruang belajar di balai warga desa",
        publicationConsent: true,
        updatedByAdminId: adminId,
      },
      {
        albumId: alb2.albumId,
        assetId: assetDambades24.assetId,
        caption: "Kondisi ruang kelas madrasah setelah pemasangan plafon baru.",
        altText: "Ruang kelas madrasah yang bersih dan terang pasca renovasi DAMBADES 2024",
        publicationConsent: true,
        updatedByAdminId: adminId,
      },
      {
        albumId: alb2.albumId,
        assetId: assetPhp2d.assetId,
        caption: "Arsip perbandingan desain partisipatif sejak PHP2D 2020.",
        altText: "Dokumentasi ruang belajar partisipatif desa binaan UKM DAKAURI",
        publicationConsent: true,
        updatedByAdminId: adminId,
      },
    ]);
  }

  // 9. News (10 published stories to verify 9+1 pagination + 1 draft)
  const existingNews = await db.select().from(news);
  if (existingNews.length === 0) {
    const storySeeds = Array.from({ length: 10 }, (_, idx) => {
      const num = 10 - idx;
      const day = String(Math.max(1, 20 - idx)).padStart(2, "0");
      return {
        title:
          idx === 0
            ? "Paviliun Literasi DAMBADES 2025 Memasuki Tahap Penyelesaian Atap"
            : idx === 1
              ? "Kolaborasi Lintas Prodi UPJ dalam Lokakarya Sanitasi Ramah Anak"
              : idx === 2
                ? "Rekap Capaian Terverifikasi DAMBADES 2024 di Tiga Ruang Kelas Madrasah"
                : `Catatan Lapangan Pengabdian UKM DAKAURI Edisi #${num}`,
        slug: `kabar-lapangan-dakauri-edisi-${num}`,
        publishStatus: "Published" as const,
        category: idx % 2 === 0 ? "Pengabdian Desa" : "Kabar Organisasi",
        author: "Tim Media DAKAURI",
        featuredImageId: idx % 3 === 0 ? assetDambades25.assetId : idx % 3 === 1 ? assetDambades24.assetId : assetNews.assetId,
        featuredAlt: `Ilustrasi kegiatan lapangan UKM DAKAURI untuk berita edisi ${num}`,
        body: `<p>Tim relawan <strong>UKM DAKAURI Universitas Pembangunan Jaya</strong> terus mengawal keberlanjutan program pemberdayaan bersama warga desa binaan.</p><p>Melalui pendekatan desain partisipatif, setiap tahap perencanaan hingga pelaksanaan dicatat secara terbuka beserta sumber data yang terverifikasi agar bermanfaat bagi masyarakat dan mitra pendukung.</p><h3>Langkah Selanjutnya</h3><ul><li>Evaluasi kenyamanan ruang bersama warga setempat.</li><li>Serah terima panduan perawatan fasilitas kepada pengurus desa.</li></ul>`,
        publishDate: `2026-11-${day}`,
        updatedByAdminId: adminId,
      };
    });

    await db.insert(news).values([
      ...storySeeds,
      {
        title: "Draf Berita Internal Belum Disetujui",
        slug: "draf-berita-internal-rahasia",
        publishStatus: "Draft",
        category: "Internal",
        author: "Editor Konten Contoh",
        featuredImageId: null,
        featuredAlt: null,
        body: "<p>Draf berita ini tidak boleh tampil di halaman publik.</p>",
        publishDate: "2026-12-20",
        updatedByAdminId: adminId,
      },
    ]);
  }

  // 10. Agendas (2 upcoming + 2 archived in the past)
  const existingAgendas = await db.select().from(agenda);
  if (existingAgendas.length === 0) {
    const plus7 = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const plus21 = new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000);
    const minus10 = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
    const minus45 = new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000);

    await db.insert(agenda).values([
      {
        title: "Sosialisasi & Pengenalan Relawan DAMBADES 2026",
        slug: "sosialisasi-relawan-dambades-2026",
        publishStatus: "Published",
        divisionId: divSosmas.divisionId,
        eventDateTime: plus7,
        location: "Auditorium Universitas Pembangunan Jaya, Bintaro",
        link: "https://example.invalid/daftar-sosialisasi",
        updatedByAdminId: adminId,
      },
      {
        title: "Lokakarya Dokumentasi Etis & Pelindungan Data Warga",
        slug: "lokakarya-dokumentasi-etis-2026",
        publishStatus: "Published",
        divisionId: divKominfo.divisionId,
        eventDateTime: plus21,
        location: "Ruang Studio B302, Kampus UPJ",
        link: null,
        updatedByAdminId: adminId,
      },
      {
        title: "Pameran Foto & Refleksi Lapangan DAMBADES 2025",
        slug: "pameran-foto-refleksi-dambades-2025",
        publishStatus: "Published",
        divisionId: divKominfo.divisionId,
        eventDateTime: minus10,
        location: "Plaza Utama Universitas Pembangunan Jaya",
        link: null,
        updatedByAdminId: adminId,
      },
      {
        title: "Rapat Kerja Tahunan UKM DAKAURI 2025/2026",
        slug: "rapat-kerja-tahunan-2025-2026",
        publishStatus: "Published",
        divisionId: divBph.divisionId,
        eventDateTime: minus45,
        location: "Kampus UPJ Bintaro",
        link: null,
        updatedByAdminId: adminId,
      },
    ]);
  }

  // 11. Recruitment singleton
  const [existingRec] = await db.select().from(recruitment).where(eq(recruitment.id, 1)).limit(1);
  if (!existingRec) {
    await db.insert(recruitment).values({
      id: 1,
      status: "Open",
      period: "Open Recruitment Relawan & Pengurus Muda 2026/2027",
      requirements:
        "Mahasiswa aktif Universitas Pembangunan Jaya dari seluruh program studi (semester 1–6).\nMemiliki komitmen mengikuti kegiatan lapangan dan rapat persiapan.\nBersedia mematuhi kode etik pengabdian dan pelindungan privasi warga desa.",
      selectionFlow:
        "1. Pengisian formulir pendaftaran eksternal.\n2. Seleksi berkas dan ketertarikan divisi.\n3. Wawancara ringan bersama pengurus inti.\n4. Pengumuman dan orientasi lapangan.",
      formUrl: "https://example.invalid/formulir-rekrutmen-dakauri",
      version: 1,
      updatedByAdminId: adminId,
    });
  }

  // 12. DownloadFile & SiteSettings singletons
  const [existingPdf] = await db.select().from(downloadFile).where(eq(downloadFile.id, 1)).limit(1);
  if (!existingPdf) {
    await db.insert(downloadFile).values({
      id: 1,
      assetId: pdfAsset.assetId,
      fileName: "Company-Profile-UKM-DAKAURI-UPJ.pdf",
      sizeBytes: pdfAsset.sizeBytes,
      version: 1,
      updatedByAdminId: adminId,
    });
  }

  const [existingSettings] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
  if (!existingSettings) {
    await db.insert(siteSettings).values({
      id: 1,
      whatsappNumber: "6281200000000",
      messageTemplate:
        "Halo Pengurus UKM DAKAURI UPJ, saya ingin berdiskusi mengenai peluang kemitraan/kolaborasi.",
      officialEmail: "ukm.dakauri@upj.ac.id",
      socialMediaLinks: [
        {
          platform: "Instagram",
          label: "@dakauri.upj",
          url: "https://www.instagram.com/dakauri.upj/",
        },
        {
          platform: "LinkedIn",
          label: "UKM DAKAURI UPJ",
          url: "https://linkedin.com/company/dakauri-upj",
        },
      ],
      secretariatAddress:
        "Gedung Kegiatan Mahasiswa, Universitas Pembangunan Jaya, Jl. Cendrawasih Raya Blok B7/P, Bintaro Jaya, Tangerang Selatan",
      version: 1,
      updatedByAdminId: adminId,
    });
  }

  // 13. Sample synthetic inbox message for admin preview
  const existingInbox = await db.select().from(inboxMessage);
  if (existingInbox.length === 0) {
    const [msg] = await db
      .insert(inboxMessage)
      .values({
        fullName: "Mitra Contoh CSR",
        institution: "Yayasan Filantropi Nusantara (Contoh)",
        email: "mitra.csr@example.invalid",
        whatsappNumber: "081299990000",
        inquiryType: "CSR",
        body: "Kami tertarik menjajaki dukungan material dan buku bacaan untuk program DAMBADES tahun ini.",
        dataConsent: true,
        submissionKeyHash: hashSubmissionKey("seed-initial-msg-1"),
        payloadHash: sha256Hex("seed-initial-msg-1"),
        submittedAt: now,
        expiresAt: computeInboxExpiresAt(now),
        status: "New",
      })
      .returning();

    await db.insert(statusHistory).values({
      messageId: msg.messageId,
      actorKind: "System",
      adminId: null,
      oldStatus: "New",
      newStatus: "New",
      note: null,
      timestamp: now,
    });
  }

  console.log("Seed selesai!");
  if (newAccounts.length > 0) {
    console.log("Akun dev baru (sandi hanya ditampilkan sekali, simpan sekarang):");
    for (const line of newAccounts) console.log(line);
  } else {
    console.log("Akun dev sudah ada. Sandinya tidak diubah.");
  }
}

seed()
  .catch((err) => {
    console.error("Seed gagal:", err);
    process.exit(1);
  })
  .finally(async () => {
    await pgClient.end();
  });
