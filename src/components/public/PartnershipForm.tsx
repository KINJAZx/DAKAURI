"use client";

import React, { useRef, useState } from "react";
import { CheckCircle2, Loader2, Send, ShieldCheck } from "lucide-react";
import { INQUIRY_TYPE_LABELS } from "@/lib/labels";

interface FormValues {
  fullName: string;
  institution: string;
  email: string;
  whatsappNumber: string;
  inquiryType: string;
  body: string;
  dataConsent: boolean;
  website: string; // Honeypot field
}

const INITIAL_VALUES: FormValues = {
  fullName: "",
  institution: "",
  email: "",
  whatsappNumber: "",
  inquiryType: "Collaboration",
  body: "",
  dataConsent: false,
  website: "",
};

function generateClientKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `dkr-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function PartnershipForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{ confirmationId: string } | null>(null);

  // Keep Idempotency-Key stable across uncertain retries; regenerate only after confirmed success or explicit edit
  const idempotencyKeyRef = useRef<string>(generateClientKey());
  const formRef = useRef<HTMLFormElement>(null);

  function handleChange<K extends keyof FormValues>(key: K, val: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: val }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    // Editing form content creates a distinct submission attempt
    idempotencyKeyRef.current = generateClientKey();
  }

  function focusFirstError(errors: Record<string, string>) {
    const order = [
      "fullName",
      "institution",
      "email",
      "whatsappNumber",
      "inquiryType",
      "body",
      "dataConsent",
    ];
    for (const key of order) {
      if (errors[key]) {
        const el = formRef.current?.querySelector<HTMLElement>(`[name="${key}"]`);
        el?.focus();
        break;
      }
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    // Lightweight client validation (never clears typed inputs)
    const localErrors: Record<string, string> = {};
    if (!values.fullName.trim()) localErrors.fullName = "Nama lengkap wajib diisi.";
    if (!values.institution.trim()) localErrors.institution = "Instansi atau organisasi wajib diisi.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      localErrors.email = "Alamat email tidak valid.";
    }
    if (!values.body.trim()) localErrors.body = "Isi pesan wajib diisi.";
    if (!values.dataConsent) {
      localErrors.dataConsent = "Anda harus menyetujui pemrosesan data pribadi untuk mengirim pesan.";
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      focusFirstError(localErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/public/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          fullName: values.fullName,
          institution: values.institution,
          email: values.email,
          whatsappNumber: values.whatsappNumber || null,
          inquiryType: values.inquiryType,
          body: values.body,
          dataConsent: values.dataConsent,
          website: values.website,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data?.error?.fields) {
          setFieldErrors(data.error.fields);
          focusFirstError(data.error.fields);
        }
        setFormError(
          data?.error?.message ??
            "Pengiriman gagal. Isian Anda tetap tersimpan di formulir, silakan coba lagi.",
        );
        return;
      }

      setReceipt({ confirmationId: data.confirmationId });
      setValues(INITIAL_VALUES);
      setFieldErrors({});
      idempotencyKeyRef.current = generateClientKey();
    } catch {
      // Network disconnect: preserve inputs & keep Idempotency-Key for safe retry!
      setFormError(
        "Koneksi terputus saat mengirim pesan. Isian Anda tidak hilang; silakan klik Kirim Pesan kembali untuk mencoba ulang secara aman.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-3xl border border-emerald/30 bg-surface p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald" aria-hidden="true" />
          <div>
            <h2 className="font-display text-2xl font-bold text-canopy">Pesan Anda Diterima</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              Terima kasih telah menghubungi UKM DAKAURI UPJ. Pesan Anda sudah tersimpan pada kotak masuk
              pengurus dengan nomor tanda terima:
            </p>
            <p className="mt-3 inline-block rounded-xl bg-canopy px-4 py-2 font-display text-lg font-bold text-ground tabular-nums-strict">
              {receipt.confirmationId}
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="min-h-[44px] rounded-xl border border-canopy/20 bg-ground px-4 py-2 text-sm font-semibold text-canopy hover:bg-canopy hover:text-ground"
              >
                Kirim Pesan Lain
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-canopy/12 bg-ground p-6 sm:p-8"
    >
      <h2 className="font-display text-2xl font-bold text-canopy">Formulir Kemitraan &amp; Masukan</h2>
      <p className="mt-2 text-sm text-ink-muted">
        Isi formulir di bawah ini untuk pengajuan sponsorship, CSR, kolaborasi, media, atau kritik dan
        saran.
      </p>

      {/* Honeypot hidden from human users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="hp-website">Situs web</label>
        <input
          id="hp-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => setValues((p) => ({ ...p, website: e.target.value }))}
        />
      </div>

      {formError && (
        <div
          role="alert"
          aria-live="polite"
          className="mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-900"
        >
          {formError}
        </div>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="block text-sm font-semibold text-canopy">
            Nama Lengkap <span className="text-red-700">*</span>
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            placeholder="Budi Santoso…"
            value={values.fullName}
            onChange={(e) => handleChange("fullName", e.target.value)}
            aria-invalid={Boolean(fieldErrors.fullName)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3.5 py-2 text-sm text-ink"
          />
          {fieldErrors.fullName && (
            <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.fullName}</p>
          )}
        </div>

        <div>
          <label htmlFor="institution" className="block text-sm font-semibold text-canopy">
            Instansi / Organisasi <span className="text-red-700">*</span>
          </label>
          <input
            id="institution"
            name="institution"
            type="text"
            autoComplete="organization"
            required
            placeholder="PT / Yayasan / Komunitas…"
            value={values.institution}
            onChange={(e) => handleChange("institution", e.target.value)}
            aria-invalid={Boolean(fieldErrors.institution)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3.5 py-2 text-sm text-ink"
          />
          {fieldErrors.institution && (
            <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.institution}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-canopy">
            Alamat Email <span className="text-red-700">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            required
            placeholder="nama@instansi.example…"
            value={values.email}
            onChange={(e) => handleChange("email", e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3.5 py-2 text-sm text-ink"
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="whatsappNumber" className="block text-sm font-semibold text-canopy">
            Nomor WhatsApp (Opsional)
          </label>
          <input
            id="whatsappNumber"
            name="whatsappNumber"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0812-xxxx-xxxx…"
            value={values.whatsappNumber}
            onChange={(e) => handleChange("whatsappNumber", e.target.value)}
            aria-invalid={Boolean(fieldErrors.whatsappNumber)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3.5 py-2 text-sm text-ink"
          />
          {fieldErrors.whatsappNumber && (
            <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.whatsappNumber}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="inquiryType" className="block text-sm font-semibold text-canopy">
            Jenis Keperluan <span className="text-red-700">*</span>
          </label>
          <select
            id="inquiryType"
            name="inquiryType"
            value={values.inquiryType}
            onChange={(e) => handleChange("inquiryType", e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3.5 py-2 text-sm text-ink"
          >
            {(["Sponsorship", "CSR", "Collaboration", "Media", "Feedback", "Other"] as const).map(
              (k) => (
                <option key={k} value={k}>
                  {INQUIRY_TYPE_LABELS[k]}
                </option>
              ),
            )}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="body" className="block text-sm font-semibold text-canopy">
            Isi Pesan <span className="text-red-700">*</span>
          </label>
          <textarea
            id="body"
            name="body"
            rows={5}
            required
            placeholder="Jelaskan rencana kolaborasi, dukungan, atau masukan Anda…"
            value={values.body}
            onChange={(e) => handleChange("body", e.target.value)}
            aria-invalid={Boolean(fieldErrors.body)}
            className="mt-1.5 w-full rounded-xl border border-canopy/20 bg-ground p-3.5 text-sm text-ink"
          />
          {fieldErrors.body && (
            <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.body}</p>
          )}
        </div>
      </div>

      {/* Privacy Notice & Explicit Consent Checkbox (UU PDP No. 27/2022, NFR-06) */}
      <div className="mt-6 rounded-2xl border border-canopy/12 bg-surface/70 p-4">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
          <p>
            <strong>Pemberitahuan Privasi:</strong> Data kontak Anda hanya digunakan pengurus UKM DAKAURI
            UPJ untuk menindaklanjuti pesan ini dan akan dianonimkan secara otomatis paling lambat 12
            bulan sejak pengiriman sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.
          </p>
        </div>

        <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm font-medium text-ink">
          <input
            type="checkbox"
            name="dataConsent"
            checked={values.dataConsent}
            onChange={(e) => handleChange("dataConsent", e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 rounded border-canopy/30 accent-emerald"
          />
          <span>
            Saya menyetujui penyimpanan dan pemrosesan data pribadi ini untuk keperluan tindak lanjut
            pesan selama maksimal 12 bulan.
          </span>
        </label>
        {fieldErrors.dataConsent && (
          <p className="mt-1.5 text-xs font-medium text-red-700">{fieldErrors.dataConsent}</p>
        )}
      </div>

      <div className="mt-6">
        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Mengirim pesan…</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Kirim Pesan</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
