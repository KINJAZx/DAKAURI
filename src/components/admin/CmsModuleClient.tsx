"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  Send,
  ArchiveRestore,
  Star,
} from "lucide-react";
import { TeamPhotoPreview } from "@/components/admin/TeamPhotoPreview";
import type { CmsType } from "@/lib/services/cmsService";
import {
  PROGRAM_STATUS_LABELS,
  PUBLISH_STATUS_LABELS,
  RECRUITMENT_STATUS_LABELS,
} from "@/lib/labels";

interface FieldDef {
  name: string;
  label: string;
  kind:
    | "text"
    | "textarea"
    | "number"
    | "range"
    | "date"
    | "datetime"
    | "checkbox"
    | "select"
    | "lines"
    | "socials";
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
  helper?: string;
  min?: number;
  max?: number;
  /** Value of a new row. Without it a new field starts empty or unchecked */
  initial?: number | boolean;
}

interface RefData {
  periods: Array<{ periodId: number; startYear: number; endYear: number; isActive: boolean }>;
  divisions: Array<{ divisionId: number; name: string }>;
  programs: Array<{ contentId: number; title: string }>;
  albums: Array<{ albumId: number; activityName: string }>;
  images: Array<{ assetId: number; width: number | null; height: number | null; publicationConsent: boolean }>;
  pdfs: Array<{ assetId: number; sizeBytes: number }>;
}

const SINGLETONS = new Set<CmsType>(["profile", "recruitment", "download-file", "site-settings"]);
const EDITORIALS = new Set<CmsType>(["programs", "albums", "news", "agendas"]);

const TYPE_TITLES: Record<CmsType, string> = {
  profile: "Profil Organisasi (Tunggal)",
  periods: "Periode Kepengurusan",
  divisions: "Divisi Organisasi",
  officers: "Daftar Pengurus",
  "team-photos": "Foto Tim",
  programs: "Program Kerja & Portofolio",
  "progress-notes": "Catatan Progres Program",
  "impact-metrics": "Metrik Dampak Terverifikasi",
  albums: "Album Dokumentasi",
  photos: "Foto Galeri",
  news: "Berita & Artikel",
  agendas: "Agenda Publik",
  recruitment: "Informasi Rekrutmen (Tunggal)",
  "download-file": "PDF Profil Organisasi (Tunggal)",
  "site-settings": "Pengaturan Situs & Kanal Resmi (Tunggal)",
};

function getPrimaryId(type: CmsType, row: Record<string, unknown>): number {
  switch (type) {
    case "profile":
    case "recruitment":
    case "download-file":
    case "site-settings":
      return 1;
    case "periods":
      return Number(row.periodId);
    case "divisions":
      return Number(row.divisionId);
    case "officers":
      return Number(row.officerId);
    case "team-photos":
      return Number(row.teamPhotoId);
    case "programs":
    case "news":
    case "agendas":
      return Number(row.contentId);
    case "progress-notes":
      return Number(row.noteId);
    case "impact-metrics":
      return Number(row.metricId);
    case "albums":
      return Number(row.albumId);
    case "photos":
      return Number(row.photoId);
  }
}

function getRowSummary(type: CmsType, row: Record<string, unknown>, refs: RefData): string {
  switch (type) {
    case "team-photos": {
      const p = refs.periods.find((x) => x.periodId === row.periodId);
      const d = refs.divisions.find((x) => x.divisionId === row.divisionId);
      const place = [d?.name ?? `Divisi #${row.divisionId}`, row.position].filter(Boolean).join(", ");
      return `${place} (${p ? `${p.startYear}/${p.endYear}` : `periode #${row.periodId}`})${row.photoConsent ? "" : ", belum berizin"}`;
    }
    case "periods":
      return `${row.startYear}/${row.endYear}${row.isActive ? " (Aktif)" : ""}`;
    case "divisions":
      return String(row.name ?? "");
    case "officers":
      return `${row.name} — ${row.position}`;
    case "programs":
      return `${row.title} (${row.year})`;
    case "progress-notes":
      return `[Program #${row.programId}] ${row.date}: ${String(row.body ?? "").slice(0, 60)}`;
    case "impact-metrics":
      return `[Program #${row.programId}] ${row.metricName}: ${row.value} ${row.unit}`;
    case "albums":
      return `${row.activityName} (${row.activityDate})`;
    case "photos":
      return `[Album #${row.albumId}] Aset #${row.assetId} — ${String(row.altText ?? "").slice(0, 50)}`;
    case "news":
      return `${row.title} (${row.publishDate})`;
    case "agendas":
      return `${row.title}`;
    default:
      return `#${getPrimaryId(type, row)}`;
  }
}

function buildFieldDefs(type: CmsType, refs: RefData): FieldDef[] {
  const periodOpts = refs.periods.map((p) => ({
    value: String(p.periodId),
    label: `${p.startYear}/${p.endYear}${p.isActive ? " (Aktif)" : ""}`,
  }));
  const divOpts = refs.divisions.map((d) => ({ value: String(d.divisionId), label: d.name }));
  const progOpts = refs.programs.map((p) => ({ value: String(p.contentId), label: `#${p.contentId} ${p.title}` }));
  const albumOpts = refs.albums.map((a) => ({ value: String(a.albumId), label: `#${a.albumId} ${a.activityName}` }));
  const imgOpts = [
    { value: "", label: "— Tanpa gambar —" },
    ...refs.images.map((i) => ({
      value: String(i.assetId),
      label: `Gambar #${i.assetId} (${i.width ?? "?"}×${i.height ?? "?"}, ${i.publicationConsent ? "Berizin" : "Belum izin"})`,
    })),
  ];
  const pdfOpts = refs.pdfs.map((p) => ({
    value: String(p.assetId),
    label: `PDF #${p.assetId} (${(p.sizeBytes / 1000).toFixed(0)} KB)`,
  }));

  switch (type) {
    case "profile":
      return [
        { name: "organizationName", label: "Nama Organisasi", kind: "text", required: true },
        { name: "slogan", label: "Slogan", kind: "text", required: true },
        { name: "history", label: "Sejarah Singkat", kind: "textarea", required: true },
        { name: "vision", label: "Visi", kind: "textarea", required: true },
        { name: "mission", label: "Misi (satu butir per baris)", kind: "lines", required: true },
        { name: "values", label: "5 Nilai Inti (tepat 5 baris)", kind: "lines", required: true },
      ];
    case "periods":
      return [
        { name: "startYear", label: "Tahun Mulai", kind: "number", required: true },
        { name: "endYear", label: "Tahun Selesai", kind: "number", required: true },
      ];
    case "divisions":
      return [
        { name: "name", label: "Nama Divisi", kind: "text", required: true },
        { name: "description", label: "Deskripsi", kind: "textarea", required: true },
        { name: "displayOrder", label: "Urutan Tampil", kind: "number" },
      ];
    case "officers":
      return [
        { name: "periodId", label: "Periode", kind: "select", required: true, options: periodOpts },
        { name: "divisionId", label: "Divisi", kind: "select", required: true, options: divOpts },
        { name: "name", label: "Nama Pengurus", kind: "text", required: true },
        { name: "position", label: "Jabatan", kind: "text", required: true },
        { name: "photoId", label: "Potret (Opsional)", kind: "select", options: imgOpts },
        { name: "photoAlt", label: "Teks Alternatif Potret", kind: "text" },
        { name: "photoConsent", label: "Pengurus menyetujui penayangan foto publik (photoConsent)", kind: "checkbox" },
      ];
    case "team-photos":
      return [
        { name: "periodId", label: "Periode", kind: "select", required: true, options: periodOpts },
        { name: "divisionId", label: "Divisi", kind: "select", required: true, options: divOpts },
        {
          name: "position",
          label: "Jabatan (khusus BPH)",
          kind: "text",
          placeholder: "Sekretaris",
          helper: "Tulis sama dengan jabatan di Daftar Pengurus. Untuk foto berdua, tulis tanpa nomor, misalnya Sekretaris. Kosongkan untuk foto bersama satu divisi.",
        },
        { name: "photoId", label: "Foto", kind: "select", required: true, options: imgOpts },
        {
          name: "photoAlt",
          label: "Teks Alternatif Foto",
          kind: "text",
          required: true,
          placeholder: "Tujuh pengurus KWU berdiri bersama",
        },
        {
          name: "isCutout",
          label: "Latar foto sudah dihapus (PNG atau WebP transparan)",
          kind: "checkbox",
          initial: true,
        },
        { name: "widthPct", label: "Lebar foto", kind: "range", min: 30, max: 140, initial: 90 },
        { name: "offsetX", label: "Geser kiri atau kanan", kind: "range", min: -50, max: 50, initial: 0 },
        {
          name: "offsetY",
          label: "Geser turun atau naik",
          kind: "range",
          min: -50,
          max: 50,
          initial: 0,
          helper: "Turunkan sampai tepi bawah foto tertutup terasering.",
        },
        { name: "photoConsent", label: "Semua orang di foto menyetujui penayangan di web (photoConsent)", kind: "checkbox" },
      ];
    case "programs":
      return [
        { name: "title", label: "Judul Program", kind: "text", required: true },
        { name: "slug", label: "Slug URL (huruf-kecil-tanda-hubung)", kind: "text", required: true },
        { name: "divisionId", label: "Divisi", kind: "select", required: true, options: divOpts },
        { name: "year", label: "Tahun", kind: "number", required: true },
        { name: "location", label: "Lokasi", kind: "text", required: true },
        { name: "startDate", label: "Tanggal Mulai", kind: "date", required: true },
        { name: "endDate", label: "Tanggal Selesai (Opsional)", kind: "date" },
        {
          name: "status",
          label: "Status Pelaksanaan",
          kind: "select",
          required: true,
          options: (["Planned", "In Progress", "Completed"] as const).map((s) => ({
            value: s,
            label: PROGRAM_STATUS_LABELS[s],
          })),
        },
        { name: "isFeatured", label: "Tandai sebagai Program Unggulan (wajib masalah, kegiatan, foto berizin & >= 3 metrik saat terbit)", kind: "checkbox" },
        { name: "coverImageId", label: "Gambar Sampul", kind: "select", options: imgOpts },
        { name: "coverAlt", label: "Teks Alternatif Sampul", kind: "text" },
        { name: "description", label: "Deskripsi Ringkas", kind: "textarea", required: true },
        { name: "problemStatement", label: "Latar Belakang Masalah (Wajib untuk Unggulan)", kind: "textarea" },
        { name: "activities", label: "Rangkaian Kegiatan (Wajib untuk Unggulan)", kind: "textarea" },
      ];
    case "progress-notes":
      return [
        { name: "programId", label: "Program", kind: "select", required: true, options: progOpts },
        { name: "date", label: "Tanggal Catatan", kind: "date", required: true },
        { name: "body", label: "Isi Catatan Progres", kind: "textarea", required: true },
      ];
    case "impact-metrics":
      return [
        { name: "programId", label: "Program", kind: "select", required: true, options: progOpts },
        { name: "metricName", label: "Nama Metrik", kind: "text", required: true },
        { name: "value", label: "Nilai Angka", kind: "text", required: true, placeholder: "120…" },
        { name: "unit", label: "Satuan", kind: "text", required: true, placeholder: "jiwa / ruang kelas…" },
        { name: "year", label: "Tahun Pengukuran", kind: "number", required: true },
        { name: "dataSource", label: "Sumber Data Resmi (Wajib)", kind: "text", required: true },
      ];
    case "albums":
      return [
        { name: "activityName", label: "Nama Kegiatan Album", kind: "text", required: true },
        { name: "activityDate", label: "Tanggal Kegiatan", kind: "date", required: true },
        {
          name: "programId",
          label: "Program Terkait (Opsional)",
          kind: "select",
          options: [{ value: "", label: "— Tidak ditautkan —" }, ...progOpts],
        },
      ];
    case "photos":
      return [
        { name: "albumId", label: "Album", kind: "select", required: true, options: albumOpts },
        { name: "assetId", label: "Aset Gambar WebP", kind: "select", required: true, options: imgOpts.slice(1) },
        { name: "caption", label: "Keterangan Foto", kind: "text" },
        { name: "altText", label: "Teks Alternatif / Alt Text (Wajib)", kind: "text", required: true },
        { name: "publicationConsent", label: "Izin publikasi foto (termasuk warga/wali) telah terverifikasi", kind: "checkbox" },
      ];
    case "news":
      return [
        { name: "title", label: "Judul Berita", kind: "text", required: true },
        { name: "slug", label: "Slug URL", kind: "text", required: true },
        { name: "category", label: "Kategori", kind: "text", required: true, placeholder: "Pengabdian Desa…" },
        { name: "author", label: "Penulis", kind: "text", required: true },
        { name: "publishDate", label: "Tanggal Terbit (jangan tanggal mendatang saat terbit)", kind: "date", required: true },
        { name: "featuredImageId", label: "Gambar Utama Berizin", kind: "select", options: imgOpts },
        { name: "featuredAlt", label: "Teks Alternatif Gambar Utama", kind: "text" },
        { name: "body", label: "Isi Berita (mendukung tag HTML aman <p>, <h3>, <ul>, <li>, <strong>, <a>)", kind: "textarea", required: true },
      ];
    case "agendas":
      return [
        { name: "title", label: "Judul Agenda", kind: "text", required: true },
        { name: "slug", label: "Slug URL", kind: "text", required: true },
        { name: "divisionId", label: "Divisi Penyelenggara", kind: "select", required: true, options: divOpts },
        { name: "eventDateTime", label: "Waktu Acara (Lokal / WIB)", kind: "datetime", required: true },
        { name: "location", label: "Lokasi", kind: "text", required: true },
        { name: "link", label: "Tautan HTTPS Opsional", kind: "text", placeholder: "https://…" },
      ];
    case "recruitment":
      return [
        {
          name: "status",
          label: "Status Rekrutmen",
          kind: "select",
          required: true,
          options: (["Open", "Closed"] as const).map((s) => ({
            value: s,
            label: RECRUITMENT_STATUS_LABELS[s],
          })),
        },
        { name: "period", label: "Nama Periode Rekrutmen", kind: "text", required: true },
        { name: "formUrl", label: "Tautan Formulir HTTPS (Wajib saat Dibuka)", kind: "text", placeholder: "https://…" },
        { name: "requirements", label: "Persyaratan (satu poin per baris)", kind: "textarea", required: true },
        { name: "selectionFlow", label: "Alur Seleksi (satu tahap per baris)", kind: "textarea", required: true },
      ];
    case "download-file":
      return [
        { name: "assetId", label: "Aset PDF Tervalidasi (<= 10 MB)", kind: "select", required: true, options: pdfOpts },
        { name: "fileName", label: "Nama Berkas Unduhan (.pdf)", kind: "text", required: true },
      ];
    case "site-settings":
      return [
        { name: "whatsappNumber", label: "Nomor WhatsApp Resmi (mis. 62812...)", kind: "text" },
        { name: "messageTemplate", label: "Templat Pesan WhatsApp", kind: "textarea" },
        { name: "officialEmail", label: "Email Resmi Organisasi", kind: "text" },
        { name: "secretariatAddress", label: "Alamat Sekretariat", kind: "textarea" },
        {
          name: "socialMediaLinks",
          label: "Tautan Media Sosial (satu baris per tautan: Platform|Label|https://url)",
          kind: "socials",
        },
      ];
  }
}

function rowToForm(type: CmsType, row: Record<string, unknown> | null, defs: FieldDef[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of defs) {
    const raw = row ? row[f.name] : f.initial;
    if (f.kind === "checkbox") {
      out[f.name] = Boolean(raw);
    } else if (f.kind === "lines") {
      out[f.name] = Array.isArray(raw) ? raw.join("\n") : "";
    } else if (f.kind === "socials") {
      out[f.name] = Array.isArray(raw)
        ? (raw as Array<{ platform: string; label: string; url: string }>)
            .map((s) => `${s.platform}|${s.label}|${s.url}`)
            .join("\n")
        : "";
    } else if (f.kind === "datetime") {
      if (raw) {
        const d = new Date(String(raw));
        if (!Number.isNaN(d.getTime())) {
          const pad = (n: number) => String(n).padStart(2, "0");
          out[f.name] = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
        } else {
          out[f.name] = "";
        }
      } else {
        out[f.name] = "";
      }
    } else if (f.kind === "select") {
      out[f.name] = raw !== null && raw !== undefined ? String(raw) : f.options?.[0]?.value ?? "";
    } else {
      out[f.name] = raw !== null && raw !== undefined ? String(raw) : "";
    }
  }
  return out;
}

function formToPayload(
  type: CmsType,
  form: Record<string, unknown>,
  defs: FieldDef[],
  version: number | null
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  if (version !== null) payload.version = version;

  const numericSelects = new Set([
    "periodId",
    "divisionId",
    "programId",
    "albumId",
    "assetId",
    "photoId",
    "coverImageId",
    "featuredImageId",
  ]);

  for (const f of defs) {
    const val = form[f.name];
    if (f.kind === "checkbox") {
      payload[f.name] = Boolean(val);
    } else if (f.kind === "number" || f.kind === "range") {
      payload[f.name] = val === "" ? 0 : Number(val);
    } else if (f.kind === "lines") {
      payload[f.name] = String(val ?? "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (f.kind === "socials") {
      payload[f.name] = String(val ?? "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [platform = "", label = "", url = ""] = line.split("|").map((p) => p.trim());
          return { platform, label, url };
        });
    } else if (f.kind === "datetime") {
      payload[f.name] = val ? new Date(String(val)).toISOString() : "";
    } else if (f.kind === "select" && numericSelects.has(f.name)) {
      payload[f.name] = val === "" ? null : Number(val);
    } else {
      const str = String(val ?? "");
      if (
        !f.required &&
        ["endDate", "photoAlt", "coverAlt", "featuredAlt", "problemStatement", "activities", "link", "formUrl", "whatsappNumber", "messageTemplate", "officialEmail", "secretariatAddress"].includes(
          f.name
        ) &&
        str.trim() === ""
      ) {
        payload[f.name] = null;
      } else {
        payload[f.name] = str;
      }
    }
  }
  return payload;
}

export function CmsModuleClient({
  type,
  initialItems,
  refs,
  csrfToken,
}: {
  type: CmsType;
  initialItems: Record<string, unknown>[];
  refs: RefData;
  csrfToken: string;
}) {
  const isSingleton = SINGLETONS.has(type);
  const isEditorial = EDITORIALS.has(type);
  const fieldDefs = useMemo(() => buildFieldDefs(type, refs), [type, refs]);

  const [items, setItems] = useState<Record<string, unknown>[]>(initialItems);
  const [editingRow, setEditingRow] = useState<Record<string, unknown> | null>(
    isSingleton ? initialItems[0] ?? null : null
  );
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>(() =>
    isSingleton ? rowToForm(type, initialItems[0] ?? null, fieldDefs) : {}
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);

  async function refreshList() {
    const res = await fetch(`/api/v1/admin/content/${type}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setItems(data.items ?? []);
      if (isSingleton) {
        const first = data.items?.[0] ?? null;
        setEditingRow(first);
        setForm(rowToForm(type, first, fieldDefs));
      }
    }
  }

  function startCreate() {
    setStatusMsg(null);
    setErrorMsg(null);
    setFieldErrors({});
    setEditingRow(null);
    setCreating(true);
    setForm(rowToForm(type, null, fieldDefs));
  }

  function startEdit(row: Record<string, unknown>) {
    setStatusMsg(null);
    setErrorMsg(null);
    setFieldErrors({});
    setCreating(false);
    setEditingRow(row);
    setForm(rowToForm(type, row, fieldDefs));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    setFieldErrors({});
    setSaving(true);

    try {
      let url = `/api/v1/admin/content/${type}`;
      let method: "POST" | "PUT" = "POST";
      let version: number | null = null;

      if (isSingleton) {
        url = `/api/v1/admin/content/${type}/1`;
        method = "PUT";
        version = editingRow ? Number(editingRow.version) : 0;
      } else if (editingRow && !creating) {
        const id = getPrimaryId(type, editingRow);
        url = `/api/v1/admin/content/${type}/${id}`;
        method = "PUT";
        version = Number(editingRow.version);
      }

      const payload = formToPayload(type, form, fieldDefs, version);
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error?.message ?? "Gagal menyimpan perubahan.");
        if (data?.error?.fields) setFieldErrors(data.error.fields);
        return;
      }

      setStatusMsg(
        method === "POST"
          ? "Data baru berhasil disimpan sebagai draf."
          : "Perubahan berhasil disimpan."
      );
      setCreating(false);
      await refreshList();
      if (!isSingleton) {
        setEditingRow(data);
        setForm(rowToForm(type, data, fieldDefs));
      }
    } catch {
      setErrorMsg("Koneksi terputus. Coba simpan kembali.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePublishToggle(row: Record<string, unknown>, action: "publish" | "withdraw") {
    setStatusMsg(null);
    setErrorMsg(null);
    setFieldErrors({});
    const id = getPrimaryId(type, row);
    const res = await fetch(`/api/v1/admin/content/${type}/${id}/${action}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken,
      },
      body: JSON.stringify({ version: Number(row.version) }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMsg(data?.error?.message ?? "Gagal mengubah status publikasi.");
      if (data?.error?.fields) setFieldErrors(data.error.fields);
      return;
    }
    setStatusMsg(action === "publish" ? "Konten berhasil diterbitkan." : "Publikasi berhasil ditarik ke Draf.");
    await refreshList();
    if (editingRow && getPrimaryId(type, editingRow) === id) {
      setEditingRow(data);
    }
  }

  async function handleActivatePeriod(row: Record<string, unknown>) {
    setStatusMsg(null);
    setErrorMsg(null);
    const id = Number(row.periodId);
    const res = await fetch(`/api/v1/admin/periods/${id}/activate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken,
      },
      body: JSON.stringify({ version: Number(row.version) }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMsg(data?.error?.message ?? "Gagal mengaktifkan periode.");
      return;
    }
    setStatusMsg(`Periode ${row.startYear}/${row.endYear} kini aktif.`);
    await refreshList();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setStatusMsg(null);
    setErrorMsg(null);
    const id = getPrimaryId(type, deleteTarget);
    const res = await fetch(`/api/v1/admin/content/${type}/${id}`, {
      method: "DELETE",
      headers: {
        "x-csrf-token": csrfToken,
        "If-Match": String(deleteTarget.version),
      },
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErrorMsg(data?.error?.message ?? "Gagal menghapus data.");
      setDeleteTarget(null);
      return;
    }
    setDeleteTarget(null);
    if (editingRow && getPrimaryId(type, editingRow) === id) {
      setEditingRow(null);
    }
    setStatusMsg("Data berhasil dihapus.");
    await refreshList();
  }

  const showForm = isSingleton || creating || editingRow !== null;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-canopy sm:text-3xl">
            {TYPE_TITLES[type]}
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Endpoint: <code>/api/v1/admin/content/{type}</code> · Seluruh perubahan dicatat ke log audit otomatis.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshList}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-canopy/15 bg-ground px-3.5 text-xs font-semibold text-canopy hover:bg-surface"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Muat Ulang</span>
          </button>
          <Link
            href="/admin/media"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-canopy/15 bg-surface px-3.5 text-xs font-semibold text-canopy hover:bg-canopy hover:text-ground"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Unggah Media / PDF</span>
          </Link>
          {!isSingleton && (
            <button
              type="button"
              onClick={startCreate}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-canopy px-4 text-xs font-semibold text-ground hover:bg-emerald"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Baru</span>
            </button>
          )}
        </div>
      </header>

      {statusMsg && (
        <div role="status" aria-live="polite" className="flex items-center gap-2 rounded-xl border border-emerald/30 bg-surface p-3.5 text-sm font-medium text-canopy">
          <CheckCircle2 className="h-4 w-4 text-emerald" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div role="alert" aria-live="polite" className="rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-medium text-red-900">
          {errorMsg}
        </div>
      )}

      {/* Collection Table for non-singleton entities */}
      {!isSingleton && (
        <section className="overflow-hidden rounded-2xl border border-canopy/12 bg-ground">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-canopy/10 bg-surface/75 text-xs font-bold text-canopy">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Ringkasan</th>
                  {isEditorial && <th className="px-4 py-3">Publikasi</th>}
                  <th className="px-4 py-3">Versi</th>
                  <th className="px-4 py-3 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-canopy/10">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-ink-muted">
                      Belum ada data. Klik <strong>Tambah Baru</strong> untuk memulai.
                    </td>
                  </tr>
                ) : (
                  items.map((row) => {
                    const id = getPrimaryId(type, row);
                    const pub = String(row.publishStatus ?? "");
                    return (
                      <tr key={id} className="hover:bg-surface/40">
                        <td className="px-4 py-3 font-mono text-xs tabular-nums-strict text-ink-muted">
                          #{id}
                        </td>
                        <td className="px-4 py-3 font-medium text-ink">{getRowSummary(type, row, refs)}</td>
                        {isEditorial && (
                          <td className="px-4 py-3">
                            <span
                              className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${
                                pub === "Published"
                                  ? "bg-emerald/15 text-emerald"
                                  : "bg-surface text-ink-muted"
                              }`}
                            >
                              {PUBLISH_STATUS_LABELS[pub] ?? pub}
                            </span>
                          </td>
                        )}
                        <td className="px-4 py-3 text-xs tabular-nums-strict text-ink-muted">
                          v{String(row.version ?? 1)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEdit(row)}
                              className="rounded-lg border border-canopy/15 bg-ground px-2.5 py-1.5 text-xs font-semibold text-canopy hover:bg-surface"
                            >
                              Sunting
                            </button>

                            {type === "periods" && !row.isActive && (
                              <button
                                type="button"
                                onClick={() => handleActivatePeriod(row)}
                                className="inline-flex items-center gap-1 rounded-lg bg-timber px-2.5 py-1.5 text-xs font-semibold text-ink hover:opacity-90"
                              >
                                <Star className="h-3 w-3" aria-hidden="true" />
                                Aktifkan
                              </button>
                            )}

                            {isEditorial && (
                              <>
                                <Link
                                  href={`/admin/preview/${type}/${id}`}
                                  className="inline-flex items-center gap-1 rounded-lg border border-canopy/15 bg-surface px-2.5 py-1.5 text-xs font-semibold text-canopy hover:bg-canopy hover:text-ground"
                                >
                                  <Eye className="h-3 w-3" aria-hidden="true" />
                                  Pratinjau
                                </Link>
                                {pub === "Draft" ? (
                                  <button
                                    type="button"
                                    onClick={() => handlePublishToggle(row, "publish")}
                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald px-2.5 py-1.5 text-xs font-semibold text-ground hover:bg-canopy"
                                  >
                                    <Send className="h-3 w-3" aria-hidden="true" />
                                    Terbitkan
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handlePublishToggle(row, "withdraw")}
                                    className="inline-flex items-center gap-1 rounded-lg border border-amber-600/30 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                                  >
                                    <ArchiveRestore className="h-3 w-3" aria-hidden="true" />
                                    Tarik publikasi
                                  </button>
                                )}
                              </>
                            )}

                            <button
                              type="button"
                              onClick={() => setDeleteTarget(row)}
                              aria-label={`Hapus ${getRowSummary(type, row, refs)}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Editor Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-canopy/15 bg-surface/55 p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-canopy/10 pb-3">
            <h2 className="font-display text-lg font-bold text-canopy">
              {isSingleton
                ? `Sunting ${TYPE_TITLES[type]}`
                : creating
                  ? "Tambah Data Baru"
                  : `Sunting #${getPrimaryId(type, editingRow!)} (v${String(editingRow?.version ?? 1)})`}
            </h2>
            {!isSingleton && (
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditingRow(null);
                }}
                className="text-xs font-semibold text-ink-muted hover:text-canopy"
              >
                Tutup formulir
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {fieldDefs.map((f) => {
              const spanFull = f.kind === "textarea" || f.kind === "lines" || f.kind === "socials" || f.kind === "checkbox";
              return (
                <div key={f.name} className={spanFull ? "sm:col-span-2" : ""}>
                  {f.kind === "checkbox" ? (
                    <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-canopy/12 bg-ground p-3.5 text-sm font-medium text-ink">
                      <input
                        type="checkbox"
                        checked={Boolean(form[f.name])}
                        onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.checked }))}
                        className="mt-0.5 h-4 w-4 accent-emerald"
                      />
                      <span>{f.label}</span>
                    </label>
                  ) : (
                    <>
                      <label htmlFor={`cms-${f.name}`} className="block text-xs font-bold text-canopy">
                        {f.label} {f.required && <span className="text-red-700">*</span>}
                        {f.kind === "range" && <output className="tabular-nums-strict"> {String(form[f.name])}%</output>}
                      </label>

                      {f.kind === "textarea" || f.kind === "lines" || f.kind === "socials" ? (
                        <textarea
                          id={`cms-${f.name}`}
                          rows={f.name === "body" ? 8 : 4}
                          value={String(form[f.name] ?? "")}
                          onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                          className="mt-1.5 w-full rounded-xl border border-canopy/20 bg-ground p-3 text-sm text-ink"
                        />
                      ) : f.kind === "select" ? (
                        <select
                          id={`cms-${f.name}`}
                          value={String(form[f.name] ?? "")}
                          onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3 text-sm text-ink"
                        >
                          {(f.options ?? []).map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={`cms-${f.name}`}
                          type={f.kind === "datetime" ? "datetime-local" : f.kind}
                          min={f.min}
                          max={f.max}
                          aria-describedby={f.helper ? `cms-${f.name}-help` : undefined}
                          placeholder={f.placeholder}
                          value={String(form[f.name] ?? "")}
                          onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                          className={
                            f.kind === "range"
                              ? "mt-1.5 min-h-[44px] w-full accent-emerald"
                              : "mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3 text-sm text-ink"
                          }
                        />
                      )}
                      {f.helper && (
                        <p id={`cms-${f.name}-help`} className="mt-1 text-xs text-ink-muted">
                          {f.helper}
                        </p>
                      )}
                    </>
                  )}
                  {fieldErrors[f.name] && (
                    <p className="mt-1 text-xs font-semibold text-red-700">{fieldErrors[f.name]}</p>
                  )}
                </div>
              );
            })}
            {type === "team-photos" && <TeamPhotoPreview form={form} divisions={refs.divisions} />}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-canopy px-6 py-2.5 text-sm font-semibold text-ground hover:bg-emerald disabled:opacity-60"
            >
              {saving ? "Menyimpan…" : creating ? "Simpan draf" : "Simpan perubahan"}
            </button>
          </div>
        </form>
      )}

      {/* Delete Confirmation Modal (FR-08 — never immediate delete) */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi penghapusan data"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-ground p-6 shadow-2xl">
            <h2 className="font-display text-xl font-bold text-canopy">Konfirmasi Penghapusan</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Anda yakin ingin menghapus <strong>{getRowSummary(type, deleteTarget, refs)}</strong>? Tindakan ini tidak dapat dibatalkan dan akan tercatat di log audit.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] rounded-xl border border-canopy/20 bg-ground px-4 text-sm font-semibold text-canopy hover:bg-surface"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="min-h-[44px] rounded-xl bg-red-700 px-5 text-sm font-semibold text-white hover:bg-red-800"
              >
                Ya, Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
