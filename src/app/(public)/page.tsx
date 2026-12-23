import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { getPublicHomeData, getPublicAlbumsData, recordAnonymousVisit } from "@/lib/services/publicData";
import { formatDateId, formatDateTimeWib, formatNumberId } from "@/lib/labels";
import { HomeMotion, ProgramCard } from "@/components/home/HomeMotion";
import { CalendarSheet, TileCount } from "@/components/public/Motif";
import { Landscape } from "@/components/home/Landscape";
import "./home.css";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [data, albums] = await Promise.all([
    getPublicHomeData(),
    getPublicAlbumsData(),
    recordAnonymousVisit("/"),
  ]);
  const { profile, featuredPrograms, impactSummary, latestNews, upcomingAgenda } = data;
  const slogan = profile?.slogan?.trim();
  const headline = slogan && slogan.length <= 40 ? slogan : "Langkah Kecil untuk Membangun Negeri";
  const gallery = albums.slice(0, 9);
  const [leadStory, ...otherStories] = latestNews;
  const intro = (
    <div className="hero-copy">
      <h1>{headline}</h1>
      <div className="hero-foot">
        <p>{profile?.organizationName ?? "UKM DAKAURI UPJ"}</p>
        <div className="home-buttons">
          <a className="btn btn-light" href="#program">
            Lihat program
          </a>
          <Link className="btn btn-dark" href="/partnership">
            Jadi mitra
          </Link>
          <a className="text-link" href="#dampak">
            Lihat dampak
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <HomeMotion intro={intro} landscape={<Landscape />}>
      <section className="home-section program-section" id="program" data-nav-tone="dark">
        <div className="section-line">
          <h2>Program unggulan</h2>
          <Link className="btn btn-dark" href="/programs">
            Semua program <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        {featuredPrograms.length ? (
          <div className="program-deck">
            {featuredPrograms.slice(0, 3).map((p) => (
              <ProgramCard key={p.contentId} title={p.title} slug={p.slug} year={p.year} cover={p.cover} />
            ))}
          </div>
        ) : (
          <p>Belum ada program unggulan yang diterbitkan.</p>
        )}
        {featuredPrograms.slice(3).map((p) => (
          <Link className="home-row" key={p.contentId} href={`/programs/${p.slug}`}>
            {p.title}
            <ArrowUpRight aria-hidden="true" />
          </Link>
        ))}
      </section>

      <section className="showcase" aria-labelledby="gallery-title" data-nav-tone="dark">
        <div className="film-stage">
          <div className="filmstrip" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => {
              const cover = gallery[i]?.cover;
              const motifs = ["air", "buku", "desa", "usaha"];
              return (
                <div key={i} className={`film-frame film-${i}`}>
                  <span className="poster-type">DAKAURI</span>
                  {cover ? (
                    <img className="film-photo" src={cover.url} alt="" loading="lazy" width="840" height="700" />
                  ) : i % 2 === 0 ? (
                    <img src={`/3d/${motifs[(i / 2) % 4]}.webp`} alt="" loading="lazy" width="840" height="700" />
                  ) : (
                    <i />
                  )}
                </div>
              );
            })}
          </div>
          <div className="film-title">
            <h2 id="gallery-title">
              Cerita dari
              <br />
              desa binaan
            </h2>
            <Link className="btn btn-dark" href="/documentation">
              Buka dokumentasi <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="home-section impact-section" id="dampak" data-nav-tone="light">
        <div className="section-line">
          <div>
            <h2>Dampak program</h2>
            {impactSummary.length > 0 && <p>Setiap genteng mewakili satu capaian yang tercatat.</p>}
          </div>
          <Link className="btn btn-outline" href="/programs?isFeatured=true">
            Portofolio dampak
          </Link>
        </div>
        {impactSummary.length ? (
          <ul className="impact-list">
            {impactSummary.slice(0, 6).map((m) => (
              <li key={m.metricId}>
                <div className="impact-figure">
                  <p>
                    <strong className="poster-type">{formatNumberId(m.value)}</strong> {m.unit}
                  </p>
                  <h3>{m.metricName}</h3>
                  <details>
                    <summary>
                      Sumber data {m.year} <ChevronDown size={16} aria-hidden="true" />
                    </summary>
                    <Link href={`/programs/${m.programSlug}`}>{m.programTitle}</Link>
                    <p>{m.dataSource}</p>
                  </details>
                </div>
                <TileCount id={m.metricId} value={m.value} unit={m.unit} />
              </li>
            ))}
          </ul>
        ) : (
          <p>Data dampak belum tersedia.</p>
        )}
      </section>

      <section className="home-section story-section" data-nav-tone="light">
        <div className="section-line">
          <h2>Kabar dari lapangan</h2>
          <Link className="btn btn-outline" href="/news">
            Semua berita
          </Link>
        </div>
        {leadStory ? (
          <div className="story-grid" data-single={otherStories.length === 0}>
            <Link className="story-lead" href={`/news/${leadStory.slug}`}>
              {leadStory.featuredImage && (
                <img
                  src={leadStory.featuredImage.url}
                  alt={leadStory.featuredImage.alt}
                  loading="lazy"
                  width={leadStory.featuredImage.width}
                  height={leadStory.featuredImage.height}
                />
              )}
              <h3>{leadStory.title}</h3>
              <time dateTime={leadStory.publishDate}>{formatDateId(leadStory.publishDate)}</time>
            </Link>
            {otherStories.length > 0 && (
              <div className="story-rest">
                {otherStories.map((n) => (
                  <Link key={n.contentId} href={`/news/${n.slug}`}>
                    <h3>{n.title}</h3>
                    <time dateTime={n.publishDate}>{formatDateId(n.publishDate)}</time>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p>Belum ada berita yang diterbitkan.</p>
        )}
      </section>
      <section className="home-section next-event" data-nav-tone="light">
        {upcomingAgenda && <CalendarSheet date={upcomingAgenda.eventDateTime} />}
        <div>
          <h2>{upcomingAgenda ? "Agenda terdekat" : "Belum ada agenda mendatang"}</h2>
          {upcomingAgenda && (
            <>
              <h3>{upcomingAgenda.title}</h3>
              <p>{formatDateTimeWib(upcomingAgenda.eventDateTime)}</p>
              <p>{upcomingAgenda.location}</p>
              <p>{upcomingAgenda.divisionName}</p>
            </>
          )}
          <Link className="btn btn-primary" href="/agendas">
            Lihat agenda
          </Link>
        </div>
      </section>
      <section className="home-section connect" data-nav-tone="light">
        <h2>Ikut ambil bagian</h2>
        <p>
          {slogan && slogan !== headline
            ? slogan
            : profile?.vision || "Kenali kegiatan UKM DAKAURI dan peluang kemitraan."}
        </p>
        <div className="home-buttons">
          <Link className="btn btn-primary" href="/join">
            Info rekrutmen
          </Link>
          <Link className="btn btn-outline" href="/partnership">
            Jadi mitra
          </Link>
        </div>
      </section>
    </HomeMotion>
  );
}
