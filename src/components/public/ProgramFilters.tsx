"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { PROGRAM_STATUS_LABELS } from "@/lib/labels";

interface Props {
  divisions: Array<{ divisionId: number; name: string }>;
  years: number[];
}

export function ProgramFilters({ divisions, years }: Props) {
  const router = useRouter();
  const sp = useSearchParams();

  const currentDivision = sp.get("divisionId") ?? "";
  const currentYear = sp.get("year") ?? "";
  const currentStatus = sp.get("status") ?? "";
  const currentFeatured = sp.get("isFeatured") ?? "";

  const hasFilters = Boolean(currentDivision || currentYear || currentStatus || currentFeatured);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(sp.toString());
    if (!value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    const qs = next.toString();
    router.push(qs ? `/programs?${qs}` : "/programs", { scroll: false });
  }

  return (
    <form
      method="get"
      action="/programs#isi"
      className="program-filters rounded-2xl border border-canopy/12 bg-surface/60 p-4 sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="filter-division" className="block text-xs font-semibold text-canopy">
            Divisi
          </label>
          <select
            id="filter-division"
            name="divisionId"
            value={currentDivision}
            onChange={(e) => updateParam("divisionId", e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/15 bg-ground px-3 text-sm text-ink"
          >
            <option value="">Semua divisi</option>
            {divisions.map((d) => (
              <option key={d.divisionId} value={String(d.divisionId)}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-year" className="block text-xs font-semibold text-canopy">
            Tahun
          </label>
          <select
            id="filter-year"
            name="year"
            value={currentYear}
            onChange={(e) => updateParam("year", e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/15 bg-ground px-3 text-sm text-ink"
          >
            <option value="">Semua tahun</option>
            {years.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-status" className="block text-xs font-semibold text-canopy">
            Status Pelaksanaan
          </label>
          <select
            id="filter-status"
            name="status"
            value={currentStatus}
            onChange={(e) => updateParam("status", e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/15 bg-ground px-3 text-sm text-ink"
          >
            <option value="">Semua status</option>
            {(["Planned", "In Progress", "Completed"] as const).map((st) => (
              <option key={st} value={st}>
                {PROGRAM_STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-featured" className="block text-xs font-semibold text-canopy">
            Kategori Portofolio
          </label>
          <select
            id="filter-featured"
            name="isFeatured"
            value={currentFeatured}
            onChange={(e) => updateParam("isFeatured", e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-canopy/15 bg-ground px-3 text-sm text-ink"
          >
            <option value="">Semua program</option>
            <option value="true">Program Unggulan Saja</option>
          </select>
        </div>

        <div className="filter-reset flex items-end">
          <button
            type="button"
            disabled={!hasFilters}
            onClick={() => router.push("/programs", { scroll: false })}
            className="btn btn-outline w-full"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Atur Ulang</span>
          </button>
        </div>
      </div>
      <noscript>
        <button className="btn btn-primary" type="submit">
          Terapkan filter
        </button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- shown only without JavaScript */}
        <a className="btn btn-subtle" href="/programs#isi">
          Atur ulang filter
        </a>
      </noscript>
    </form>
  );
}
