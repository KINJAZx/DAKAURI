"use client";

import React, { useState } from "react";
import { CheckCircle2, Eraser, MessageSquarePlus, RefreshCw } from "lucide-react";
import {
  formatDateTimeWib,
  INQUIRY_TYPE_LABELS,
  MESSAGE_STATUS_LABELS,
} from "@/lib/labels";

interface InboxSummary {
  messageId: number;
  fullName: string;
  institution: string;
  email: string;
  inquiryType: string;
  status: string;
  submittedAt: string;
  expiresAt: string;
}

interface InboxDetail extends InboxSummary {
  whatsappNumber: string | null;
  body: string;
  history: Array<{
    historyId: number;
    actorKind: "Admin" | "System";
    adminId: number | null;
    adminName: string | null;
    oldStatus: string;
    newStatus: string;
    note: string | null;
    timestamp: string;
  }>;
}

export function InboxClient({
  initialItems,
  initialCounts,
  csrfToken,
}: {
  initialItems: InboxSummary[];
  initialCounts: Record<string, number>;
  csrfToken: string;
}) {
  const [items, setItems] = useState<InboxSummary[]>(initialItems);
  const [counts, setCounts] = useState<Record<string, number>>(initialCounts);
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [selected, setSelected] = useState<InboxDetail | null>(null);
  const [noteInput, setNoteInput] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadList(nextStatus = statusFilter, nextType = typeFilter) {
    const qs = new URLSearchParams();
    if (nextStatus) qs.set("status", nextStatus);
    if (nextType) qs.set("inquiryType", nextType);
    const res = await fetch(`/api/v1/admin/messages${qs.toString() ? `?${qs}` : ""}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setItems(data.items ?? []);
      setCounts(data.counts ?? {});
    }
  }

  async function openDetail(messageId: number) {
    setError(null);
    const res = await fetch(`/api/v1/admin/messages/${messageId}`, { cache: "no-store" });
    if (res.ok) {
      setSelected(await res.json());
    }
  }

  async function transitionStatus(targetStatus: "In Progress" | "Resolved") {
    if (!selected) return;
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/v1/admin/messages/${selected.messageId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken,
      },
      body: JSON.stringify({
        expectedStatus: selected.status,
        status: targetStatus,
        note: noteInput.trim() || null,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data?.error?.message ?? "Gagal mengubah status pesan.");
      return;
    }
    setNoteInput("");
    setNotice(`Status pesan #${selected.messageId} diperbarui menjadi ${MESSAGE_STATUS_LABELS[targetStatus]}.`);
    await Promise.all([loadList(), openDetail(selected.messageId)]);
  }

  async function appendNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !noteInput.trim()) return;
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/v1/admin/messages/${selected.messageId}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken,
      },
      body: JSON.stringify({ note: noteInput }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data?.error?.message ?? "Gagal menyimpan catatan.");
      return;
    }
    setNoteInput("");
    setNotice("Catatan internal ditambahkan (jangan simpan data pribadi di catatan).");
    await openDetail(selected.messageId);
  }

  async function redactNote(historyId: number) {
    if (!selected) return;
    setError(null);
    setNotice(null);
    const res = await fetch(
      `/api/v1/admin/messages/${selected.messageId}/notes/${historyId}`,
      {
        method: "DELETE",
        headers: { "x-csrf-token": csrfToken },
      }
    );
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error?.message ?? "Gagal meredaksi catatan.");
      return;
    }
    setNotice("Teks catatan berhasil dihapus permanen sementara metadata riwayat tetap terjaga.");
    await openDetail(selected.messageId);
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-canopy sm:text-3xl">
            Pesan Masuk Kemitraan &amp; Kontak
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Retensi otomatis 12 bulan (UU PDP). Hubungi pengirim melalui kanal resmi di luar CMS dan hindari menyalin data pribadi pada catatan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadList()}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-canopy/15 bg-ground px-4 text-xs font-semibold text-canopy hover:bg-surface"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Segarkan</span>
        </button>
      </header>

      {/* Status summary counts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["New", "In Progress", "Resolved", "Anonymized"] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => {
              const next = statusFilter === st ? "" : st;
              setStatusFilter(next);
              loadList(next, typeFilter);
            }}
            className={`rounded-2xl border p-4 text-left transition-colors ${
              statusFilter === st
                ? "border-canopy bg-canopy text-ground"
                : "border-canopy/12 bg-surface/65 text-canopy hover:bg-surface"
            }`}
          >
            <p className="text-xs font-semibold opacity-80">{MESSAGE_STATUS_LABELS[st]}</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums-strict">
              {counts[st] ?? 0}
            </p>
          </button>
        ))}
      </div>

      {/* Type filter */}
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="inbox-type" className="text-xs font-bold text-canopy">
          Jenis Keperluan:
        </label>
        <select
          id="inbox-type"
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            loadList(statusFilter, e.target.value);
          }}
          className="min-h-[40px] rounded-xl border border-canopy/20 bg-ground px-3 text-xs font-semibold text-ink"
        >
          <option value="">Semua jenis</option>
          {(["Sponsorship", "CSR", "Collaboration", "Media", "Feedback", "Other"] as const).map(
            (t) => (
              <option key={t} value={t}>
                {INQUIRY_TYPE_LABELS[t]}
              </option>
            )
          )}
        </select>
      </div>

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

      <div className="grid gap-6 lg:grid-cols-12">
        {/* List */}
        <div className="space-y-2.5 lg:col-span-5">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-canopy/12 bg-surface/50 p-8 text-center text-sm text-ink-muted">
              Tidak ada pesan yang sesuai filter.
            </div>
          ) : (
            items.map((m) => (
              <button
                key={m.messageId}
                type="button"
                onClick={() => openDetail(m.messageId)}
                className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                  selected?.messageId === m.messageId
                    ? "border-emerald bg-surface"
                    : "border-canopy/12 bg-ground hover:bg-surface/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-emerald">
                    {INQUIRY_TYPE_LABELS[m.inquiryType] ?? m.inquiryType}
                  </span>
                  <span className="rounded-md bg-canopy/10 px-2 py-0.5 font-semibold text-canopy">
                    {MESSAGE_STATUS_LABELS[m.status] ?? m.status}
                  </span>
                </div>
                <p className="mt-1.5 font-display text-sm font-bold text-ink">{m.fullName}</p>
                <p className="text-xs text-ink-muted">{m.institution}</p>
                <p className="mt-2 text-[11px] text-ink-muted">
                  #{m.messageId} · {formatDateTimeWib(m.submittedAt)}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Detail & Audit History */}
        <div className="lg:col-span-7">
          {!selected ? (
            <div className="rounded-2xl border border-canopy/12 bg-surface/40 p-10 text-center text-sm text-ink-muted">
              Pilih pesan di sebelah kiri untuk membaca rincian dan memperbarui status tindak lanjut.
            </div>
          ) : (
            <div className="rounded-2xl border border-canopy/15 bg-ground p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-canopy/10 pb-4">
                <div>
                  <span className="inline-block rounded-md bg-surface px-2.5 py-1 text-xs font-semibold text-emerald">
                    {INQUIRY_TYPE_LABELS[selected.inquiryType]} · {MESSAGE_STATUS_LABELS[selected.status]}
                  </span>
                  <h2 className="mt-2 font-display text-xl font-bold text-canopy">
                    {selected.fullName}
                  </h2>
                  <p className="text-xs text-ink-muted">
                    {selected.institution} · {selected.email}
                    {selected.whatsappNumber ? ` · WA: ${selected.whatsappNumber}` : ""}
                  </p>
                </div>
                <div className="text-right text-xs text-ink-muted">
                  <p>Masuk: {formatDateTimeWib(selected.submittedAt)}</p>
                  <p>Batas retensi: {formatDateTimeWib(selected.expiresAt)}</p>
                </div>
              </div>

              <div className="rounded-xl bg-surface/65 p-4 text-sm leading-relaxed text-ink">
                {selected.body}
              </div>

              {/* Allowed SRS Figure 3.12 status transition actions */}
              {selected.status !== "Anonymized" ? (
                <div className="space-y-3 rounded-xl border border-canopy/12 p-4">
                  <form onSubmit={appendNote} className="space-y-2">
                    <label htmlFor="inbox-note" className="block text-xs font-bold text-canopy">
                      Catatan Tindak Lanjut (jangan masukkan data pribadi pengirim)
                    </label>
                    <textarea
                      id="inbox-note"
                      rows={2}
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Contoh: Sudah dibalas via email resmi, menunggu konfirmasi jadwal rapat…"
                      className="w-full rounded-xl border border-canopy/20 bg-ground p-2.5 text-sm"
                    />
                    <div className="flex flex-wrap gap-2">
                      {selected.status === "New" && (
                        <button
                          type="button"
                          onClick={() => transitionStatus("In Progress")}
                          className="min-h-[42px] rounded-xl bg-canopy px-4 text-xs font-semibold text-ground hover:bg-emerald"
                        >
                          Tandai Diproses
                        </button>
                      )}
                      {selected.status === "In Progress" && (
                        <button
                          type="button"
                          onClick={() => transitionStatus("Resolved")}
                          className="min-h-[42px] rounded-xl bg-emerald px-4 text-xs font-semibold text-ground hover:bg-canopy"
                        >
                          Tandai Selesai
                        </button>
                      )}
                      {selected.status === "Resolved" && (
                        <button
                          type="button"
                          onClick={() => transitionStatus("In Progress")}
                          className="min-h-[42px] rounded-xl bg-timber px-4 text-xs font-semibold text-ink"
                        >
                          Buka Kembali ke Diproses
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={!noteInput.trim()}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-canopy/20 bg-ground px-4 text-xs font-semibold text-canopy hover:bg-surface disabled:opacity-50"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tambah Catatan Saja</span>
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <p className="rounded-xl bg-surface p-3 text-xs font-medium text-ink-muted">
                  Pesan ini telah dianonimkan dan tidak dapat dibuka kembali atau diubah.
                </p>
              )}

              {/* Immutable Status History */}
              <div>
                <h3 className="font-display text-sm font-bold text-canopy">
                  Riwayat Status &amp; Catatan
                </h3>
                <ol className="mt-3 space-y-2.5">
                  {selected.history.map((h) => (
                    <li
                      key={h.historyId}
                      className="rounded-xl border border-canopy/10 bg-surface/45 p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-canopy">
                          {MESSAGE_STATUS_LABELS[h.oldStatus] ?? h.oldStatus} →{" "}
                          {MESSAGE_STATUS_LABELS[h.newStatus] ?? h.newStatus}
                        </span>
                        <span className="text-ink-muted">
                          {h.actorKind === "System" ? "Sistem" : h.adminName ?? `Admin #${h.adminId}`} ·{" "}
                          {formatDateTimeWib(h.timestamp)}
                        </span>
                      </div>
                      {h.note && (
                        <div className="mt-2 flex items-start justify-between gap-2 rounded-lg bg-ground p-2.5 text-ink">
                          <span>{h.note}</span>
                          <button
                            type="button"
                            onClick={() => redactNote(h.historyId)}
                            title="Hapus teks catatan secara permanen"
                            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-800 hover:bg-red-100"
                          >
                            <Eraser className="h-3 w-3" aria-hidden="true" />
                            <span>Redaksi</span>
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
