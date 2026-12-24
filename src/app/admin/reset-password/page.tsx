"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, KeyRound, Loader2 } from "lucide-react";

function ResetPasswordForm() {
  const sp = useSearchParams();
  const token = sp.get("token") ?? "";
  const purposeParam = sp.get("purpose") === "Invite" ? "Invite" : "Reset";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 10) {
      setError("Kata sandi minimal 10 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    if (!token) {
      setError("Token tidak ditemukan pada tautan. Minta tautan baru kepada pengurus.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          purpose: purposeParam,
          newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error?.message ?? "Tautan tidak valid atau telah kedaluwarsa.");
        return;
      }
      setDone(data.message ?? "Kata sandi berhasil diatur.");
    } catch {
      setError("Koneksi terputus. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-canopy/15 bg-ground p-8 shadow-xl">
      <Link
        href="/admin/login"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-emerald hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Kembali ke Halaman Masuk</span>
      </Link>

      <BrandLogo className="mt-5 h-16 w-auto" />
      <h1 className="mt-4 font-display text-2xl font-bold text-canopy">
        {purposeParam === "Invite" ? "Aktivasi Akun & Atur Kata Sandi" : "Atur Kata Sandi Baru"}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Buat kata sandi unik minimal 10 karakter. Tautan hanya berlaku 60 menit dan satu kali pakai.
      </p>

      {done ? (
        <div role="status" aria-live="polite" className="mt-6 rounded-2xl bg-surface p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-canopy">
            <CheckCircle2 className="h-5 w-5 text-emerald" aria-hidden="true" />
            <span>{done}</span>
          </p>
          <Link
            href="/admin/login"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-canopy px-5 py-2.5 text-sm font-semibold text-ground hover:bg-emerald"
          >
            Masuk Sekarang
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-medium text-red-900"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="new-password" className="block text-sm font-semibold text-canopy">
              Kata Sandi Baru (min. 10 karakter)
            </label>
            <input
              id="new-password"
              type="password"
              required
              minLength={10}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3.5 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="confirm-password" className="block text-sm font-semibold text-canopy">
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="confirm-password"
              type="password"
              required
              minLength={10}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
                <span>Menyimpan kata sandi…</span>
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>Simpan Kata Sandi</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="architectural-grid flex min-h-screen items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-sm text-ink-muted">Memuat formulir…</div>}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
