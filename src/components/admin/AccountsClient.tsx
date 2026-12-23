"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, Shield, UserPlus } from "lucide-react";

interface AccountRow {
  adminId: number;
  name: string;
  email: string;
  role: "SuperAdmin" | "Editor";
  isActive: boolean;
  isPendingInvite: boolean;
  isLocked: boolean;
}

export function AccountsClient({
  initialAccounts,
  currentAdminId,
  csrfToken,
}: {
  initialAccounts: AccountRow[];
  currentAdminId: number;
  csrfToken: string;
}) {
  const [accounts, setAccounts] = useState<AccountRow[]>(initialAccounts);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"Editor" | "SuperAdmin">("Editor");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function refresh() {
    const res = await fetch("/api/v1/admin/accounts", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setAccounts(data.items ?? []);
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/admin/accounts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify({ name, email, role }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error?.message ?? "Gagal mengundang pengurus.");
        return;
      }
      setNotice(data.message ?? "Undangan berhasil dibuat.");
      setName("");
      setEmail("");
      setRole("Editor");
      await refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function resendInvite(adminId: number) {
    setNotice(null);
    setError(null);
    const res = await fetch(`/api/v1/admin/accounts/${adminId}/invite`, {
      method: "POST",
      headers: { "x-csrf-token": csrfToken },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data?.error?.message ?? "Gagal mengirim ulang undangan.");
      return;
    }
    setNotice(data.message ?? "Undangan dikirim ulang.");
  }

  async function updateAccount(
    adminId: number,
    patch: { role?: "SuperAdmin" | "Editor"; isActive?: boolean }
  ) {
    setNotice(null);
    setError(null);
    const res = await fetch(`/api/v1/admin/accounts/${adminId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken,
      },
      body: JSON.stringify(patch),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data?.error?.message ?? "Gagal memperbarui akun.");
      return;
    }
    setNotice("Perubahan akun berhasil diterapkan dan sesi terkait telah disesuaikan.");
    await refresh();
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-extrabold text-canopy sm:text-3xl">
          Manajemen Akun Pengurus
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Khusus SuperAdmin. Sistem selalu menjaga minimal 1 SuperAdmin aktif. Menonaktifkan akun akan segera mencabut seluruh sesinya.
        </p>
      </header>

      {notice && (
        <div role="status" aria-live="polite" className="flex items-center gap-2 rounded-xl border border-emerald/30 bg-surface p-3.5 text-sm font-medium text-canopy">
          <CheckCircle2 className="h-4 w-4 text-emerald" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div role="alert" aria-live="polite" className="rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-medium text-red-900">
          {error}
        </div>
      )}

      {/* Invite new officer */}
      <form
        onSubmit={handleInvite}
        className="rounded-2xl border border-canopy/15 bg-surface/60 p-6"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-emerald" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-canopy">Undang Pengurus Baru</h2>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="acc-name" className="block text-xs font-bold text-canopy">
              Nama Pengurus
            </label>
            <input
              id="acc-name"
              type="text"
              required
              placeholder="Nama lengkap…"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="acc-email" className="block text-xs font-bold text-canopy">
              Email Resmi
            </label>
            <input
              id="acc-email"
              type="email"
              required
              spellCheck={false}
              placeholder="pengurus@dakauri.example…"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="acc-role" className="block text-xs font-bold text-canopy">
              Peran
            </label>
            <select
              id="acc-role"
              value={role}
              onChange={(e) => setRole(e.target.value as "Editor" | "SuperAdmin")}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/20 bg-ground px-3 text-sm"
            >
              <option value="Editor">Editor</option>
              <option value="SuperAdmin">SuperAdmin</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-canopy px-5 text-sm font-semibold text-ground hover:bg-emerald disabled:opacity-60"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          <span>{submitting ? "Mengirim undangan…" : "Kirim Undangan Aktivasi"}</span>
        </button>
      </form>

      {/* Accounts Table */}
      <div className="overflow-hidden rounded-2xl border border-canopy/12 bg-ground">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-canopy/10 bg-surface/75 text-xs font-bold text-canopy">
              <tr>
                <th className="px-4 py-3">Pengurus</th>
                <th className="px-4 py-3">Peran</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-canopy/10">
              {accounts.map((acc) => (
                <tr key={acc.adminId}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">
                      {acc.name}{" "}
                      {acc.adminId === currentAdminId && (
                        <span className="text-xs text-emerald">(Anda)</span>
                      )}
                    </p>
                    <p className="text-xs text-ink-muted">{acc.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded-md bg-surface px-2.5 py-1 text-xs font-semibold text-canopy">
                      <Shield className="h-3 w-3 text-emerald" aria-hidden="true" />
                      {acc.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {acc.isPendingInvite ? (
                      <span className="rounded-md bg-amber-100 px-2.5 py-1 text-amber-900">
                        Menunggu Aktivasi
                      </span>
                    ) : acc.isActive ? (
                      <span className="rounded-md bg-emerald/15 px-2.5 py-1 text-emerald">
                        Aktif {acc.isLocked ? "(Terkunci)" : ""}
                      </span>
                    ) : (
                      <span className="rounded-md bg-red-100 px-2.5 py-1 text-red-800">
                        Nonaktif
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      {acc.isPendingInvite ? (
                        <button
                          type="button"
                          onClick={() => resendInvite(acc.adminId)}
                          className="rounded-lg border border-canopy/20 bg-surface px-3 py-1.5 text-xs font-semibold text-canopy hover:bg-canopy hover:text-ground"
                        >
                          Kirim Ulang Undangan
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              updateAccount(acc.adminId, {
                                role: acc.role === "SuperAdmin" ? "Editor" : "SuperAdmin",
                              })
                            }
                            className="rounded-lg border border-canopy/15 bg-ground px-3 py-1.5 text-xs font-semibold text-canopy hover:bg-surface"
                          >
                            Ubah ke {acc.role === "SuperAdmin" ? "Editor" : "SuperAdmin"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateAccount(acc.adminId, { isActive: !acc.isActive })
                            }
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              acc.isActive
                                ? "border border-red-200 bg-red-50 text-red-800 hover:bg-red-100"
                                : "bg-emerald text-ground hover:bg-canopy"
                            }`}
                          >
                            {acc.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
