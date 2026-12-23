"use client";

import React, { useState } from "react";
import { CheckCircle2, FileText, ShieldAlert, ShieldCheck, Upload } from "lucide-react";

interface MediaRow {
  assetId: number;
  kind: "Image" | "PDF";
  sizeBytes: number;
  width: number | null;
  height: number | null;
  state: "Pending" | "Ready" | "Revoked";
  publicationConsent: boolean;
  consentRef: string | null;
  createdAt: string;
  revokedAt: string | null;
}

export function MediaManagerClient({
  initialItems,
  csrfToken,
}: {
  initialItems: MediaRow[];
  csrfToken: string;
}) {
  const [items, setItems] = useState<MediaRow[]>(initialItems);
  const [uploadKind, setUploadKind] = useState<"image" | "pdf">("image");
  const [consentOnUpload, setConsentOnUpload] = useState(false);
  const [consentRef, setConsentRef] = useState("");
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [approveTarget, setApproveTarget] = useState<MediaRow | null>(null);
  const [approveRef, setApproveRef] = useState("");
  const [revokeTarget, setRevokeTarget] = useState<MediaRow | null>(null);

  async function refresh() {
    const res = await fetch("/api/v1/admin/media", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setItems(data.items ?? []);
    }
  }

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice(null);
    setError(null);
    const formEl = e.currentTarget;
    const fileInput = formEl.querySelector<HTMLInputElement>('input[type="file"]');
    const file = fileInput?.files?.[0];
    if (!file) {
      setError("Pilih berkas terlebih dahulu.");
      return;
    }

    const fd = new FormData();
    fd.append("file", file);
    if (uploadKind === "image") {
      fd.append("publicationConsent", String(consentOnUpload));
      if (consentRef.trim()) fd.append("consentRef", consentRef.trim());
    }

    setUploading(true);
    try {
      const endpoint =
        uploadKind === "image" ? "/api/v1/admin/upload/image" : "/api/v1/admin/upload/pdf";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "x-csrf-token": csrfToken },
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error?.message ?? "Unggahan gagal.");
        return;
      }
      setNotice(
        uploadKind === "image"
          ? `Gambar #${data.assetId} berhasil dikonversi ke WebP (${data.width}×${data.height}, EXIF dibersihkan).`
          : `PDF #${data.assetId} (${Math.round(data.sizeBytes / 1000)} KB) berhasil divalidasi dan disimpan.`
      );
      formEl.reset();
      setConsentOnUpload(false);
      setConsentRef("");
      await refresh();
    } catch {
      setError("Koneksi terputus saat mengunggah berkas.");
    } finally {
      setUploading(false);
    }
  }

  async function confirmApprove() {
    if (!approveTarget) return;
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/v1/admin/media/${approveTarget.assetId}/consent`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken,
      },
      body: JSON.stringify({ publicationConsent: true, consentRef: approveRef }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data?.error?.message ?? "Gagal menyetujui izin media.");
      return;
    }
    setApproveTarget(null);
    setApproveRef("");
    setNotice(`Izin publikasi untuk aset #${data.assetId} berhasil dicatat.`);
    await refresh();
  }

  async function confirmRevoke() {
    if (!revokeTarget) return;
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/v1/admin/media/${revokeTarget.assetId}/consent`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken,
      },
      body: JSON.stringify({ publicationConsent: false }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data?.error?.message ?? "Gagal mencabut izin media.");
      return;
    }
    setRevokeTarget(null);
    setNotice(
      `Izin aset #${data.assetId} dicabut permanen. Ditarik ke Draf: ${data.withdrawnAlbums?.length ?? 0} album, ${data.withdrawnNews?.length ?? 0} berita, ${data.withdrawnPrograms?.length ?? 0} program.`
    );
    await refresh();
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-extrabold text-canopy sm:text-3xl">
          Media &amp; Izin Publikasi
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Unggah foto (JPG/PNG/WebP ≤ 5 MB, otomatis konversi WebP &amp; hapus EXIF/GPS) atau PDF profil (≤ 10 MB), serta cabut izin secara serentak di seluruh halaman publik.
        </p>
      </header>

      {notice && (
        <div role="status" aria-live="polite" className="flex items-center gap-2 rounded-xl border border-emerald/30 bg-surface p-3.5 text-sm font-medium text-canopy">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div role="alert" aria-live="polite" className="rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-medium text-red-900">
          {error}
        </div>
      )}

      {/* Upload Box */}
      <form
        onSubmit={handleUpload}
        className="rounded-2xl border border-canopy/15 bg-surface/60 p-6 space-y-4"
      >
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setUploadKind("image")}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold ${
              uploadKind === "image"
                ? "bg-canopy text-ground"
                : "border border-canopy/15 bg-ground text-canopy"
            }`}
          >
            Unggah Gambar (maks 5 MB → WebP)
          </button>
          <button
            type="button"
            onClick={() => setUploadKind("pdf")}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold ${
              uploadKind === "pdf"
                ? "bg-canopy text-ground"
                : "border border-canopy/15 bg-ground text-canopy"
            }`}
          >
            Unggah PDF Company Profile (maks 10 MB)
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="media-file" className="block text-xs font-bold text-canopy">
              Pilih Berkas
            </label>
            <input
              id="media-file"
              type="file"
              accept={uploadKind === "image" ? "image/jpeg,image/png,image/webp" : "application/pdf"}
              className="mt-1.5 block w-full rounded-xl border border-canopy/20 bg-ground p-2.5 text-xs text-ink"
            />
          </div>

          {uploadKind === "image" && (
            <div className="space-y-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-canopy">
                <input
                  type="checkbox"
                  checked={consentOnUpload}
                  onChange={(e) => setConsentOnUpload(e.target.checked)}
                  className="h-4 w-4 accent-emerald"
                />
                <span>Setujui izin publikasi sekaligus (memerlukan referensi bukti izin)</span>
              </label>
              {consentOnUpload && (
                <input
                  type="text"
                  placeholder="Nomor/referensi bukti izin (mis. REF-IZIN-2026-01)…"
                  value={consentRef}
                  onChange={(e) => setConsentRef(e.target.value)}
                  className="min-h-[40px] w-full rounded-xl border border-canopy/20 bg-ground px-3 text-xs text-ink"
                />
              )}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-canopy px-5 text-sm font-semibold text-ground hover:bg-emerald disabled:opacity-60"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>{uploading ? "Memproses berkas…" : "Unggah & Validasi"}</span>
        </button>
      </form>

      {/* Media Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((m) => (
          <article
            key={m.assetId}
            className="flex flex-col overflow-hidden rounded-2xl border border-canopy/12 bg-ground"
          >
            <div className="flex aspect-[3/2] items-center justify-center overflow-hidden bg-surface">
              {m.state === "Revoked" ? (
                <div className="flex flex-col items-center gap-1 text-xs font-semibold text-red-700">
                  <ShieldAlert className="h-6 w-6" aria-hidden="true" />
                  <span>Dicabut ({m.state})</span>
                </div>
              ) : m.kind === "PDF" ? (
                <div className="flex flex-col items-center gap-1 text-canopy">
                  <FileText className="h-8 w-8 text-timber" aria-hidden="true" />
                  <span className="text-xs font-semibold">PDF · {(m.sizeBytes / 1000).toFixed(0)} KB</span>
                </div>
              ) : (
                <img
                  src={`/api/v1/admin/media/${m.assetId}`}
                  alt={`Pratinjau media #${m.assetId}`}
                  width={m.width ?? 400}
                  height={m.height ?? 300}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div className="flex flex-1 flex-col p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-canopy">Aset #{m.assetId}</span>
                <span
                  className={`rounded-md px-2 py-0.5 font-semibold ${
                    m.state === "Revoked"
                      ? "bg-red-100 text-red-800"
                      : m.publicationConsent
                        ? "bg-emerald/15 text-emerald"
                        : "bg-surface text-ink-muted"
                  }`}
                >
                  {m.state === "Revoked"
                    ? "Dicabut"
                    : m.publicationConsent
                      ? "Izin Aktif"
                      : "Belum Berizin"}
                </span>
              </div>
              <p className="mt-1 text-ink-muted tabular-nums-strict">
                {m.kind} · {(m.sizeBytes / 1000).toFixed(1)} KB
                {m.width && m.height ? ` · ${m.width}×${m.height}` : ""}
              </p>

              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {m.state === "Ready" && !m.publicationConsent && (
                  <button
                    type="button"
                    onClick={() => {
                      setApproveTarget(m);
                      setApproveRef("");
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-emerald px-3 text-xs font-semibold text-ground hover:bg-canopy"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Setujui Izin</span>
                  </button>
                )}
                {m.state === "Ready" && (
                  <button
                    type="button"
                    onClick={() => setRevokeTarget(m)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-800 hover:bg-red-100"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Cabut izin</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Approve Modal */}
      {approveTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-ground p-6 shadow-2xl">
            <h2 className="font-display text-lg font-bold text-canopy">
              Setujui Izin Publikasi Aset #{approveTarget.assetId}
            </h2>
            <p className="mt-2 text-xs text-ink-muted">
              Catat nomor referensi bukti persetujuan (termasuk bukti persetujuan wali bila memuat anak/warga). Referensi ini tidak pernah ditampilkan ke publik.
            </p>
            <input
              type="text"
              placeholder="Contoh: REF-IZIN-DAMBADES-2026-04…"
              value={approveRef}
              onChange={(e) => setApproveRef(e.target.value)}
              className="mt-4 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3 text-sm"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setApproveTarget(null)}
                className="min-h-[42px] rounded-xl border border-canopy/20 px-4 text-xs font-semibold text-canopy"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmApprove}
                className="min-h-[42px] rounded-xl bg-emerald px-4 text-xs font-semibold text-ground"
              >
                Simpan Persetujuan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Modal */}
      {revokeTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-ground p-6 shadow-2xl">
            <h2 className="font-display text-lg font-bold text-red-800">
              Cabut Izin Aset #{revokeTarget.assetId}?
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Pencabutan izin langsung menghapus berkas media dari penyimpanan, menyembunyikan seluruh pemakaiannya di publik, serta menarik album, berita, atau program unggulan yang menjadi tidak lengkap kembali ke <strong>Draf</strong>.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRevokeTarget(null)}
                className="min-h-[42px] rounded-xl border border-canopy/20 px-4 text-xs font-semibold text-canopy"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmRevoke}
                className="min-h-[42px] rounded-xl bg-red-700 px-4 text-xs font-semibold text-white"
              >
                Cabut Izin Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
