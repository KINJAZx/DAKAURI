import { PublicPage } from "@/components/public/PublicPage";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Users, CheckCircle2, Layers } from "lucide-react";
import { parsePositiveInt } from "@/lib/http/responses";
import { getPublicOrganizationData, recordAnonymousVisit } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tentang Kami & Struktur Pengurus",
  description:
    "Profil resmi, sejarah, visi, misi, lima nilai inti, daftar divisi, serta struktur kepengurusan UKM DAKAURI UPJ berdasarkan periode.",
};

function getInitials(name: string): string {
  return name
    .replace(/\(.*?\)/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function AboutPage({
  searchParams,
}: {
  searchParams: Promise<{ periodId?: string }>;
}) {
  await recordAnonymousVisit("/about");
  const sp = await searchParams;
  let periodId: number | null = null;
  if (sp.periodId) {
    const parsed = parsePositiveInt(sp.periodId);
    if (!parsed) notFound();
    periodId = parsed;
  }

  const res = await getPublicOrganizationData(periodId);
  if (res.notFoundPeriod) {
    notFound();
  }
  const { profile, divisions, availablePeriods, selectedPeriodId, officers } = res.data;

  const selectedPeriod = availablePeriods.find((p) => p.periodId === selectedPeriodId);

  return (
    <PublicPage
      art="desa"
      action="Kenali DAKAURI"
      intro={
        <>
          <h1>Tentang kami</h1>
          <p>{profile?.slogan ?? "Dari Kami Untuk Negeri"}</p>
        </>
      }
    >
      <section className="history">
        <h2>Sejarah DAKAURI</h2>
        <p className="mt-4 leading-relaxed text-ink-muted">
          {profile?.history ?? "Profil organisasi belum diisi oleh pengurus."}
        </p>
      </section>
      {profile && (
        <section className="mt-14 grid gap-6 lg:grid-cols-12">
          <div className="depth-card rounded-3xl bg-canopy p-8 text-ground lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-ground">Visi</h2>
            <p className="mt-4 text-base leading-relaxed text-ground/88">{profile.vision}</p>
          </div>

          <div className="depth-card rounded-3xl border border-canopy/12 bg-surface/70 p-8 lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-canopy">Misi</h2>
            <ul className="mt-4 space-y-3">
              {profile.mission.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-ink">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-12">
            <h2 className="font-display text-2xl font-bold text-canopy">Lima Nilai Inti</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {profile.values.map((val, idx) => (
                <div
                  key={idx}
                  className="depth-card rounded-2xl border border-canopy/12 bg-ground p-5 shadow-2xs"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-surface font-display text-sm font-bold text-canopy tabular-nums-strict">
                    {idx + 1}
                  </span>
                  <p className="mt-3 font-display text-base font-bold text-ink">{val}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Divisions */}
      <section className="mt-16">
        <div className="flex items-center gap-2.5">
          <Layers className="h-5 w-5 text-emerald" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-canopy sm:text-3xl">Divisi</h2>
        </div>

        {divisions.length === 0 ? (
          <p className="mt-4 text-sm text-ink-muted">Belum ada data divisi yang tersedia.</p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {divisions.map((div) => (
              <article
                key={div.divisionId}
                className="depth-card rounded-2xl border border-canopy/12 bg-ground p-6"
              >
                <h3 className="font-display text-lg font-bold text-canopy">{div.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{div.description}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Management Structure by Period */}
      <section id="struktur-pengurus" className="mt-16 border-t border-canopy/10 pt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-emerald" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-canopy sm:text-3xl">
                Struktur Pengurus
              </h2>
            </div>
            <p className="mt-2 text-sm text-ink-muted">
              Pilih periode kepengurusan untuk melihat pengurus aktif maupun arsip periode sebelumnya.
              Potret pengurus hanya ditampilkan dengan persetujuan eksplisit.
            </p>
          </div>

          {availablePeriods.length > 0 && (
            <nav aria-label="Pilih periode kepengurusan" className="flex flex-wrap gap-2">
              {availablePeriods.map((p) => {
                const active = p.periodId === selectedPeriodId;
                return (
                  <a
                    key={p.periodId}
                    href={`/about?periodId=${p.periodId}#struktur-pengurus`}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold tabular-nums-strict transition-colors ${
                      active
                        ? "bg-canopy text-ground"
                        : "border border-canopy/15 bg-ground text-canopy hover:bg-surface"
                    }`}
                  >
                    <span>
                      {p.startYear}/{p.endYear}
                    </span>
                    {p.isActive && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[11px] ${
                          active ? "bg-timber text-ink" : "bg-surface text-emerald"
                        }`}
                      >
                        Aktif
                      </span>
                    )}
                  </a>
                );
              })}
            </nav>
          )}
        </div>

        {availablePeriods.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-canopy/10 bg-surface/60 p-8 text-center text-sm text-ink-muted">
            Belum ada periode kepengurusan yang tercatat.
          </div>
        ) : officers.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-canopy/10 bg-surface/60 p-8 text-center text-sm text-ink-muted">
            Belum ada data pengurus pada periode{" "}
            {selectedPeriod ? `${selectedPeriod.startYear}/${selectedPeriod.endYear}` : "ini"}.
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {officers.map((off) => (
              <article
                key={off.officerId}
                className="depth-card flex items-center gap-4 rounded-2xl border border-canopy/12 bg-ground p-5"
              >
                {"photo" in off && off.photo ? (
                  <img
                    src={off.photo.url}
                    alt={off.photo.alt}
                    width={off.photo.width}
                    height={off.photo.height}
                    loading="lazy"
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                  />
                ) : (
                  <div
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-surface font-display text-lg font-bold text-canopy"
                    aria-hidden="true"
                  >
                    {getInitials(off.name)}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="truncate font-display text-base font-bold text-ink">{off.name}</h3>
                  <p className="text-sm font-medium text-emerald">{off.position}</p>
                  <p className="mt-0.5 truncate text-xs text-ink-muted">{off.divisionName}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PublicPage>
  );
}
