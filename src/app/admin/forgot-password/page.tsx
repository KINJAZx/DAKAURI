"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { ArrowLeft, Loader2, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error?.message ?? "Permintaan gagal. Silakan coba kembali.");
        return;
      }
      setMessage(
        data.message ??
          "Jika alamat email terdaftar dan aktif, tautan pemulihan (berlaku 60 menit) telah dikirim."
      );
    } catch {
      setError("Koneksi terputus. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="architectural-grid flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-canopy/15 bg-ground p-8 shadow-xl">
        <Link
          href="/admin/login"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-emerald hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Halaman Masuk</span>
        </Link>

        <BrandLogo className="mt-5 h-16 w-auto" />
        <h1 className="mt-4 font-display text-2xl font-bold text-canopy">Lupa Kata Sandi</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Masukkan email akun pengurus aktif Anda untuk menerima tautan pemulihan satu kali pakai (berlaku 60 menit).
        </p>

        {message && (
          <div
            role="status"
            aria-live="polite"
            className="mt-5 rounded-xl border border-emerald/30 bg-surface p-4 text-sm text-canopy"
          >
            {message}
          </div>
        )}

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="forgot-email" className="block text-sm font-semibold text-canopy">
              Email Pengurus
            </label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              spellCheck={false}
              placeholder="nama@dakauri.example…"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3.5 py-2 text-sm text-ink"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-canopy px-5 py-3 text-sm font-semibold text-ground hover:bg-emerald disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Mengirim tautan…</span>
              </>
            ) : (
              <>
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Kirim Tautan Pemulihan</span>
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
