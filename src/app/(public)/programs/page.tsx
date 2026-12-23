import { PublicPage } from "@/components/public/PublicPage";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Award } from "lucide-react";
import { ProgramFilters } from "@/components/public/ProgramFilters";
import { parsePositiveInt } from "@/lib/http/responses";
import { formatNumberId, PROGRAM_STATUS_LABELS } from "@/lib/labels";
import { getPublicProgramsData, recordAnonymousVisit } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Program Kerja & Portofolio Dampak",
  description:
    "Daftar program kerja terbit dan portofolio dampak sosial unggulan UKM DAKAURI UPJ (PHP2D, DAMBADES) lengkap dengan sumber data.",
};

const VALID_STATUS = new Set(["Planned", "In Progress", "Completed"]);

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: Promise<{
    divisionId?: string;
    year?: string;
    status?: string;
    isFeatured?: string;
  }>;
}) {
  await recordAnonymousVisit("/programs");
  const sp = await searchParams;

  const filters: {
    divisionId?: number;
    year?: number;
    status?: "Planned" | "In Progress" | "Completed";
    isFeatured?: boolean;
  } = {};

  if (sp.divisionId) {
    const d = parsePositiveInt(sp.divisionId);
    if (d) filters.divisionId = d;
  }
  if (sp.year) {
    const y = parsePositiveInt(sp.year);
    if (y) filters.year = y;
  }
  if (sp.status && VALID_STATUS.has(sp.status)) {
    filters.status = sp.status as "Planned" | "In Progress" | "Completed";
  }
  if (sp.isFeatured === "true") filters.isFeatured = true;
  if (sp.isFeatured === "false") filters.isFeatured = false;

  const { items, availableDivisions, availableYears } = await getPublicProgramsData(filters);

  return (
    <PublicPage
      art="buku"
      action="Telusuri program"
      intro={
        <>
          <h1>Program &amp; dampak</h1>
          <p>Telusuri kerja tiap divisi, perkembangan kegiatan, dan dampaknya bagi masyarakat.</p>
        </>
      }
    >
      <div className="mt-8">
        <ProgramFilters divisions={availableDivisions} years={availableYears} />
      </div>

      {items.length === 0 ? (
        <div
          role="status"
          className="mt-10 rounded-2xl border border-canopy/12 bg-surface/60 p-10 text-center"
        >
          <p className="font-display text-lg font-bold text-canopy">Tidak ada program yang cocok</p>
          <p className="mt-2 text-sm text-ink-muted">
            Coba ubah kombinasi filter divisi, tahun, atau status pelaksanaan.
          </p>
          <Link href="/programs" className="btn btn-primary mt-5">
            Tampilkan Semua Program
          </Link>
        </div>
      ) : (
        <div className="program-results mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.contentId}
              data-featured={item.isFeatured}
              className="depth-card flex flex-col overflow-hidden rounded-2xl border border-canopy/12 bg-ground"
            >
              {item.cover ? (
                <div className="aspect-[3/2] w-full overflow-hidden bg-surface">
                  <img
                    src={item.cover.url}
                    alt={item.cover.alt}
                    width={item.cover.width}
                    height={item.cover.height}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="art-cover" aria-hidden="true">
                  <img src="/3d/desa.webp" alt="" loading="lazy" width="480" height="320" />
                </div>
              )}

              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="tabular-nums-strict rounded-md bg-canopy px-2.5 py-1 text-ground">
                    {item.year}
                  </span>
                  <span className="rounded-md bg-surface px-2.5 py-1 text-canopy">
                    {PROGRAM_STATUS_LABELS[item.status] ?? item.status}
                  </span>
                  {item.isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-timber px-2.5 py-1 text-ink">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      Unggulan
                    </span>
                  )}
                </div>

                <h2 className="mt-3 font-display text-lg font-bold text-canopy">
                  <Link href={`/programs/${item.slug}`} className="hover:text-emerald">
                    {item.title}
                  </Link>
                </h2>

                <p className="mt-1 text-xs font-medium text-emerald">{item.divisionName}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-timber" aria-hidden="true" />
                  <span>{item.location}</span>
                </p>

                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                  {item.description}
                </p>

                {item.topMetrics.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-canopy/10 pt-4">
                    {item.topMetrics.map((m) => (
                      <div key={m.metricId} className="rounded-lg bg-surface/80 px-2.5 py-1.5 text-xs">
                        <span className="font-bold text-canopy tabular-nums-strict">
                          {formatNumberId(m.value)} {m.unit}
                        </span>{" "}
                        <span className="text-ink-muted">{m.metricName}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-auto pt-5">
                  <Link
                    href={`/programs/${item.slug}`}
                    className={item.isFeatured ? "btn btn-light" : "btn btn-primary"}
                  >
                    <span>Lihat detail program</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </PublicPage>
  );
}
