"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Loader2, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error?.message ?? "Gagal masuk. Periksa kembali kredensial Anda.");
        return;
      }
      router.push("/admin");
      router.refresh();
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
          href="/"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-emerald hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Situs Publik</span>
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-canopy text-ground">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-canopy">Masuk Pengurus</h1>
            <p className="text-xs text-ink-muted">Panel CMS UKM DAKAURI UPJ</p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="mt-5 rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-medium text-red-900"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold text-canopy">
              Email Resmi Pengurus
            </label>
            <input
              id="login-email"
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

          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold text-canopy">
              Kata Sandi
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Minimal 10 karakter…"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3.5 py-2 text-sm text-ink"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-canopy px-5 py-3 text-sm font-semibold text-ground transition-colors hover:bg-emerald disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Memeriksa akun…</span>
              </>
            ) : (
              <span>Masuk ke Panel CMS</span>
            )}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-ink-muted">
          <Link href="/admin/forgot-password" className="font-semibold text-emerald hover:underline">
            Lupa kata sandi?
          </Link>
          <span>Kunci otomatis 15 menit setelah 5 gagal</span>
        </div>
      </div>
    </main>
  );
}
