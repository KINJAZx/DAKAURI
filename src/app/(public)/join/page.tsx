import Link from "next/link";
import { PublicPage } from "@/components/public/PublicPage";
import type { Metadata } from "next";
import { CheckCircle2, ExternalLink, ListChecks, ShieldAlert } from "lucide-react";
import { RECRUITMENT_STATUS_LABELS } from "@/lib/labels";
import { getPublicRecruitmentData, recordAnonymousVisit } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bergabung — Open Recruitment",
  description:
    "Informasi status pendaftaran, persyaratan, alur seleksi, dan tautan formulir resmi relawan UKM DAKAURI UPJ.",
};

export default async function JoinPage() {
  await recordAnonymousVisit("/join");
  const rec = await getPublicRecruitmentData();
  const isOpen = rec.status === "Open" && "formUrl" in rec && Boolean(rec.formUrl);

  const reqLines = rec.requirements
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const flowLines = rec.selectionFlow
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <PublicPage
      art="relawan"
      action="Lihat persyaratan"
      intro={
        <>
          <span className="join-status">
            Pendaftaran {RECRUITMENT_STATUS_LABELS[rec.status] ?? rec.status}
          </span>
          <h1>Bergabung bersama kami</h1>
          <p>{rec.period}</p>
        </>
      }
    >
      {" "}
      {/* Registration CTA strictly visible ONLY when Open (FR-06, TC-06) */}
      <div className="mt-8 rounded-3xl border border-canopy/12 bg-canopy p-7 text-ground sm:p-9">
        {isOpen && "formUrl" in rec && rec.formUrl ? (
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold text-ground">Pendaftaran Sedang Dibuka</h2>
              <p className="mt-2 text-sm leading-relaxed text-ground/82">
                Pendaftaran diarahkan melalui formulir eksternal resmi agar data pelamar tidak disimpan
                di server situs publik ini.
              </p>
            </div>
            <a
              href={rec.formUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-light"
            >
              <span>Buka Formulir Pendaftaran</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        ) : (
          <div className="flex items-start gap-4">
            <ShieldAlert className="mt-1 h-6 w-6 shrink-0 text-timber" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-bold text-ground">
                Pendaftaran Saat Ini Ditutup
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ground/82">
                Pantau{" "}
                <Link className="underline" href="/news">
                  Berita
                </Link>{" "}
                dan{" "}
                <Link className="underline" href="/agendas">
                  Agenda
                </Link>{" "}
                untuk pengumuman periode berikutnya.
              </p>
            </div>
          </div>
        )}
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="depth-card rounded-2xl border border-canopy/12 bg-ground p-6">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-canopy">Persyaratan</h2>
          </div>
          {reqLines.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">Informasi persyaratan belum tersedia.</p>
          ) : (
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink">
              {reqLines.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="depth-card rounded-2xl border border-canopy/12 bg-surface/65 p-6">
          <div className="flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-emerald" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-canopy">Alur Seleksi</h2>
          </div>
          {flowLines.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">Informasi alur seleksi belum tersedia.</p>
          ) : (
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-ink">
              {flowLines.map((line, i) => (
                <li key={i} className="rounded-xl bg-ground p-3.5 border border-canopy/10">
                  {line}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </PublicPage>
  );
}
