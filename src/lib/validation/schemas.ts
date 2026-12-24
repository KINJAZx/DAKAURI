import { z } from "zod";
import { isValidHttpsUrl } from "@/lib/security/sanitize";

const nonEmptyTrimmed = (label: string, max = 5000) =>
  z
    .string({ error: `${label} wajib diisi.` })
    .transform((s) => s.trim())
    .refine((s) => s.length > 0, { message: `${label} tidak boleh kosong.` })
    .refine((s) => s.length <= max, { message: `${label} terlalu panjang (maks ${max} karakter).` });

const httpsUrlSchema = z
  .string()
  .transform((s) => s.trim())
  .refine((s) => isValidHttpsUrl(s), {
    message: "Tautan harus berupa URL HTTPS yang valid.",
  });

const dateYmdSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD.")
  .refine(
    (s) => {
      const d = new Date(`${s}T00:00:00Z`);
      return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
    },
    { message: "Tanggal tidak ada di kalender." }
  );

const slugSchema = z
  .string()
  .transform((s) => s.trim().toLowerCase())
  .refine((s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s), {
    message: "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.",
  });

export const publicMessageSchema = z
  .object({
    fullName: nonEmptyTrimmed("Nama lengkap", 120),
    institution: nonEmptyTrimmed("Instansi atau organisasi", 160),
    email: z
      .string({ error: "Alamat email wajib diisi." })
      .transform((s) => s.trim().toLowerCase())
      .refine((s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s), {
        message: "Alamat email tidak valid.",
      }),
    whatsappNumber: z
      .string()
      .optional()
      .nullable()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null))
      .refine((s) => s === null || /^[+\d\s()-]{8,25}$/.test(s), {
        message: "Nomor WhatsApp tidak valid.",
      }),
    inquiryType: z.enum(["Sponsorship", "CSR", "Collaboration", "Media", "Feedback", "Other"], {
      error: "Jenis keperluan tidak valid.",
    }),
    body: nonEmptyTrimmed("Isi pesan", 4000),
    dataConsent: z.literal(true, {
      error: "Anda harus menyetujui pemrosesan data pribadi untuk mengirim pesan.",
    }),
    website: z.string().optional().default(""),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z
      .string({ error: "Email wajib diisi." })
      .transform((s) => s.trim().toLowerCase())
      .refine((s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s), {
        message: "Alamat email tidak valid.",
      }),
    password: z.string({ error: "Kata sandi wajib diisi." }).min(1, "Kata sandi wajib diisi."),
  })
  .strict();

export const forgotPasswordSchema = z
  .object({
    email: z
      .string({ error: "Email wajib diisi." })
      .transform((s) => s.trim().toLowerCase())
      .refine((s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s), {
        message: "Alamat email tidak valid.",
      }),
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    token: nonEmptyTrimmed("Token", 256),
    purpose: z.enum(["Invite", "Reset"], { error: "Tujuan tautan tidak valid." }),
    newPassword: z
      .string({ error: "Kata sandi baru wajib diisi." })
      .min(10, "Kata sandi minimal 10 karakter.")
      .max(128, "Kata sandi maksimal 128 karakter."),
  })
  .strict();

export const createAccountSchema = z
  .object({
    name: nonEmptyTrimmed("Nama pengurus", 120),
    email: z
      .string({ error: "Email wajib diisi." })
      .transform((s) => s.trim().toLowerCase())
      .refine((s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s), {
        message: "Alamat email tidak valid.",
      }),
    role: z.enum(["SuperAdmin", "Editor"], { error: "Peran tidak valid." }),
  })
  .strict();

export const updateAccountSchema = z
  .object({
    role: z.enum(["SuperAdmin", "Editor"]).optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((d) => d.role !== undefined || d.isActive !== undefined, {
    message: "Minimal satu perubahan peran atau status harus dikirim.",
  });

export const updateMessageStatusSchema = z
  .object({
    expectedStatus: z.enum(["New", "In Progress", "Resolved", "Anonymized"]),
    status: z.enum(["In Progress", "Resolved"]),
    note: z
      .string()
      .optional()
      .nullable()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null)),
  })
  .strict();

export const addMessageNoteSchema = z
  .object({
    note: nonEmptyTrimmed("Catatan tindak lanjut", 2000),
  })
  .strict();

export const mediaConsentSchema = z
  .object({
    publicationConsent: z.boolean(),
    consentRef: z
      .string()
      .optional()
      .nullable()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null)),
  })
  .strict();

export const versionOnlySchema = z
  .object({
    version: z.number().int().positive("Versi data wajib positif."),
  })
  .strict();

export const profileWriteSchema = z
  .object({
    version: z.number().int().min(0),
    organizationName: nonEmptyTrimmed("Nama organisasi", 160),
    slogan: nonEmptyTrimmed("Slogan", 240),
    history: nonEmptyTrimmed("Sejarah", 10000),
    vision: nonEmptyTrimmed("Visi", 2000),
    mission: z.array(nonEmptyTrimmed("Butir misi", 500)).min(1, "Minimal 1 butir misi."),
    values: z.array(nonEmptyTrimmed("Nilai inti", 240)).length(5, "Harus terdiri dari tepat 5 nilai inti."),
  })
  .strict();

export const periodWriteSchema = z
  .object({
    version: z.number().int().min(1).optional(),
    startYear: z.number().int().min(2000).max(2100),
    endYear: z.number().int().min(2000).max(2100),
  })
  .strict()
  .refine((d) => d.endYear >= d.startYear, {
    message: "Tahun selesai tidak boleh lebih kecil dari tahun mulai.",
    path: ["endYear"],
  });

export const divisionWriteSchema = z
  .object({
    version: z.number().int().min(1).optional(),
    name: nonEmptyTrimmed("Nama divisi", 120),
    description: nonEmptyTrimmed("Deskripsi divisi", 2000),
    displayOrder: z.number().int().min(0).default(0),
  })
  .strict();

export const officerWriteSchema = z
  .object({
    version: z.number().int().min(1).optional(),
    periodId: z.number().int().positive(),
    divisionId: z.number().int().positive(),
    name: nonEmptyTrimmed("Nama pengurus", 120),
    position: nonEmptyTrimmed("Jabatan", 120),
    photoId: z.number().int().positive().nullable().optional().default(null),
    photoAlt: z
      .string()
      .nullable()
      .optional()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null)),
    photoConsent: z.boolean().default(false),
  })
  .strict();

export const teamPhotoWriteSchema = z
  .object({
    version: z.number().int().min(1).optional(),
    periodId: z.number().int().positive(),
    divisionId: z.number().int().positive(),
    position: z.string().trim().max(120).default(""),
    photoId: z.number({ message: "Pilih foto tim." }).int().positive(),
    photoAlt: nonEmptyTrimmed("Teks alternatif foto tim", 300),
    photoConsent: z.boolean().default(false),
    isCutout: z.boolean().default(true),
    widthPct: z.number().int().min(30, "Lebar foto 30 sampai 140.").max(140, "Lebar foto 30 sampai 140.").default(90),
    offsetX: z.number().int().min(-50, "Geser -50 sampai 50.").max(50, "Geser -50 sampai 50.").default(0),
    offsetY: z.number().int().min(-50, "Geser -50 sampai 50.").max(50, "Geser -50 sampai 50.").default(0),
  })
  .strict();

export const programWriteSchema = z
  .object({
    version: z.number().int().min(1).optional(),
    title: nonEmptyTrimmed("Judul program", 180),
    slug: slugSchema,
    divisionId: z.number().int().positive(),
    year: z.number().int().min(2000).max(2100),
    location: nonEmptyTrimmed("Lokasi", 200),
    startDate: dateYmdSchema,
    endDate: dateYmdSchema.nullable().optional().default(null),
    status: z.enum(["Planned", "In Progress", "Completed"]),
    isFeatured: z.boolean().default(false),
    coverImageId: z.number().int().positive().nullable().optional().default(null),
    coverAlt: z
      .string()
      .nullable()
      .optional()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null)),
    description: nonEmptyTrimmed("Deskripsi program", 8000),
    problemStatement: z
      .string()
      .nullable()
      .optional()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null)),
    activities: z
      .string()
      .nullable()
      .optional()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null)),
  })
  .strict()
  .refine((d) => !d.endDate || d.endDate >= d.startDate, {
    message: "Tanggal selesai tidak boleh mendahului tanggal mulai.",
    path: ["endDate"],
  });

export const progressNoteWriteSchema = z
  .object({
    version: z.number().int().min(1).optional(),
    programId: z.number().int().positive(),
    date: dateYmdSchema,
    body: nonEmptyTrimmed("Catatan progres", 4000),
  })
  .strict();

export const impactMetricWriteSchema = z
  .object({
    version: z.number().int().min(1).optional(),
    programId: z.number().int().positive(),
    metricName: nonEmptyTrimmed("Nama metrik", 140),
    value: z
      .union([z.number(), z.string()])
      .transform((v) => String(v).trim())
      .refine((v) => /^-?\d+(?:\.\d+)?$/.test(v) && Number.isFinite(Number(v)), {
        message: "Nilai metrik harus berupa angka yang valid.",
      }),
    unit: nonEmptyTrimmed("Satuan", 60),
    year: z.number().int().min(2000).max(2100),
    dataSource: nonEmptyTrimmed("Sumber data", 300),
  })
  .strict();

export const albumWriteSchema = z
  .object({
    version: z.number().int().min(1).optional(),
    programId: z.number().int().positive().nullable().optional().default(null),
    activityName: nonEmptyTrimmed("Nama kegiatan", 180),
    activityDate: dateYmdSchema,
  })
  .strict();

export const photoWriteSchema = z
  .object({
    version: z.number().int().min(1).optional(),
    albumId: z.number().int().positive(),
    assetId: z.number().int().positive(),
    caption: z
      .string()
      .optional()
      .default("")
      .transform((s) => s.trim()),
    altText: nonEmptyTrimmed("Teks alternatif (alt text)", 300),
    publicationConsent: z.boolean().default(false),
  })
  .strict();

export const newsWriteSchema = z
  .object({
    version: z.number().int().min(1).optional(),
    title: nonEmptyTrimmed("Judul berita", 200),
    slug: slugSchema,
    category: nonEmptyTrimmed("Kategori", 80),
    author: nonEmptyTrimmed("Penulis", 120),
    featuredImageId: z.number().int().positive().nullable().optional().default(null),
    featuredAlt: z
      .string()
      .nullable()
      .optional()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null)),
    body: nonEmptyTrimmed("Isi berita", 40000),
    publishDate: dateYmdSchema,
  })
  .strict();

export const agendaWriteSchema = z
  .object({
    version: z.number().int().min(1).optional(),
    title: nonEmptyTrimmed("Judul agenda", 200),
    slug: slugSchema,
    divisionId: z.number().int().positive(),
    eventDateTime: z
      .string({ error: "Waktu agenda wajib diisi." })
      .refine((s) => !Number.isNaN(new Date(s).getTime()), {
        message: "Format waktu agenda tidak valid (gunakan ISO 8601).",
      }),
    location: nonEmptyTrimmed("Lokasi agenda", 200),
    link: z
      .string()
      .nullable()
      .optional()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null))
      .refine((s) => s === null || isValidHttpsUrl(s), {
        message: "Tautan agenda harus berupa URL HTTPS yang valid.",
      }),
  })
  .strict();

export const recruitmentWriteSchema = z
  .object({
    version: z.number().int().min(0),
    status: z.enum(["Open", "Closed"]),
    period: nonEmptyTrimmed("Periode rekrutmen", 100),
    requirements: nonEmptyTrimmed("Persyaratan", 4000),
    selectionFlow: nonEmptyTrimmed("Alur seleksi", 4000),
    formUrl: z
      .string()
      .nullable()
      .optional()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null)),
  })
  .strict()
  .superRefine((d, ctx) => {
    if (d.status === "Open") {
      if (!d.formUrl || !isValidHttpsUrl(d.formUrl)) {
        ctx.addIssue({
          code: "custom",
          path: ["formUrl"],
          message: "Tautan formulir HTTPS wajib diisi saat status rekrutmen Dibuka.",
        });
      }
    } else if (d.formUrl && !isValidHttpsUrl(d.formUrl)) {
      ctx.addIssue({
        code: "custom",
        path: ["formUrl"],
        message: "Tautan formulir harus berupa URL HTTPS yang valid.",
      });
    }
  });

export const downloadFileWriteSchema = z
  .object({
    version: z.number().int().min(0),
    assetId: z.number().int().positive(),
    fileName: nonEmptyTrimmed("Nama berkas PDF", 160),
  })
  .strict();

export const siteSettingsWriteSchema = z
  .object({
    version: z.number().int().min(0),
    whatsappNumber: z
      .string()
      .nullable()
      .optional()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null)),
    messageTemplate: z
      .string()
      .nullable()
      .optional()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null)),
    officialEmail: z
      .string()
      .nullable()
      .optional()
      .transform((s) => (s && s.trim().length > 0 ? s.trim().toLowerCase() : null))
      .refine((s) => s === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s), {
        message: "Email resmi organisasi tidak valid.",
      }),
    socialMediaLinks: z
      .array(
        z
          .object({
            platform: nonEmptyTrimmed("Platform", 60),
            label: nonEmptyTrimmed("Label tautan", 80),
            url: httpsUrlSchema,
          })
          .strict()
      )
      .default([]),
    secretariatAddress: z
      .string()
      .nullable()
      .optional()
      .transform((s) => (s && s.trim().length > 0 ? s.trim() : null)),
  })
  .strict();
