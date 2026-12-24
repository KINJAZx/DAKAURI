import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crew } from "@/components/about/Crew";
import { ValueDeck } from "@/components/about/ValueDeck";
import { TerraceEdge } from "@/components/public/Motif";
import { PublicPage } from "@/components/public/PublicPage";
import { parsePositiveInt } from "@/lib/http/responses";
import { getPublicMilestones, getPublicOrganizationData, recordAnonymousVisit } from "@/lib/services/publicData";
import "../stage.css";
import "./about.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tentang Kami & Struktur Pengurus",
  description:
    "Profil resmi, sejarah, visi, misi, lima nilai inti, daftar divisi, serta struktur kepengurusan UKM DAKAURI UPJ berdasarkan periode.",
};

const patterns = ["year-rings", "year-rays", "year-dots"];

/** Keeps words such as "nilai-nilai" on one line. */
const keepWhole = (text: string) =>
  text.split(/(\p{L}+-\p{L}+)/u).map((part, i) => (i % 2 ? <span key={i} className="whole">{part}</span> : part));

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

  const [res, milestones] = await Promise.all([getPublicOrganizationData(periodId), getPublicMilestones()]);
  if (res.notFoundPeriod) {
    notFound();
  }
  const { profile, divisions, availablePeriods, selectedPeriodId, officers, teamPhotos } = res.data;

  return (
    <PublicPage
      art="desa"
      action="Kenali DAKAURI"
      stage
      intro={
        <>
          <h1>Tentang kami</h1>
          <p>{profile?.slogan ?? "Dari Kami Untuk Negeri"}</p>
        </>
      }
    >
      <div className="stage-flow about-stage">
        <section className="about-past" data-plain={milestones.length === 0}>
          <div>
            <h2>Sejarah DAKAURI</h2>
            <p>{profile?.history ?? "Profil organisasi belum diisi oleh pengurus."}</p>
          </div>
          {milestones.length > 0 && (
            <ul className="year-row">
              {milestones.map((m, i) => (
                <li key={m.contentId}>
                  <Link className={`year-frame ${patterns[i]}`} href={`/programs/${m.slug}`}>
                    <span className="poster-type">{m.label}</span>
                    <i aria-hidden="true" />
                    <b className="poster-type">{m.year}</b>
                    <span className="sr-only">{m.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {profile && (
          <>
            <div className="about-aim">
              <section className="glass-pane">
                <h2>Visi</h2>
                <p className="poster-type">
                  <span>{keepWhole(profile.vision)}</span>
                </p>
              </section>
              <section className="glass-pane">
                <h2>Misi</h2>
                <ul className="poster-type">
                  {profile.mission.map((item, i) => (
                    <li key={i}>
                      <span>{keepWhole(item)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
            <section className="about-values">
              <h2 id="nilai-inti">Lima nilai inti</h2>
              <ValueDeck values={profile.values} />
            </section>
          </>
        )}
        <TerraceEdge fills={["#087749", "#1d935a", "#8fd68a", "#ffffff"]} />
      </div>

      <section id="struktur-pengurus" className="about-crew">
        <div className="crew-head">
          <h2>Divisi dan pengurus</h2>
          {availablePeriods.length > 0 && (
            <nav aria-label="Pilih periode kepengurusan">
              {availablePeriods.map((p) => (
                <a
                  key={p.periodId}
                  href={`/about?periodId=${p.periodId}#struktur-pengurus`}
                  aria-current={p.periodId === selectedPeriodId ? "page" : undefined}
                >
                  {p.startYear}/{p.endYear}
                  {p.isActive && <span>Aktif</span>}
                </a>
              ))}
            </nav>
          )}
        </div>
        {availablePeriods.length === 0 && <p className="crew-note">Belum ada periode kepengurusan yang tercatat.</p>}
        {divisions.length === 0 ? (
          <p className="crew-note">Belum ada data divisi yang tersedia.</p>
        ) : (
          <Crew divisions={divisions} officers={officers} teamPhotos={teamPhotos} />
        )}
      </section>
    </PublicPage>
  );
}
