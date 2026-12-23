import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChevronDown, CalendarDays, MapPin } from "lucide-react";
import { getPublicHomeData, getPublicAlbumsData, recordAnonymousVisit } from "@/lib/services/publicData";
import { formatDateId, formatDateTimeWib, formatNumberId } from "@/lib/labels";
import { HomeMotion, ProgramCard } from "@/components/home/HomeMotion";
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
  const intro = (
    <>
      {featuredPrograms.slice(0, 3).map((program, index) => (
        <Link
          key={program.contentId}
          className={`orb ${["a", "b", "c"][index]}`}
          href={`/programs/${program.slug}`}
          aria-label={program.title}
        >
          <span>{program.title}</span>
        </Link>
      ))}
      <div className="hero-copy">
        <h1>{headline}</h1>
        <p>{profile?.organizationName ?? "UKM DAKAURI UPJ"}</p>
        <div className="home-buttons">
          <a className="btn btn-light" href="#program">
            Lihat program <ArrowDown />
          </a>
          <Link className="btn btn-dark" href="/partnership">
            Jadi mitra <ArrowUpRight />
          </Link>
        </div>
      </div>
      <a className="btn jump-cue" href="#dampak">
        Lihat dampak <ArrowDown />
      </a>
    </>
  );

  return (
    <HomeMotion intro={intro} landscape={<Landscape />}>
      <section className="home-section program-section" id="program" data-nav-tone="dark">
        <div className="section-line">
          <h2>Program unggulan</h2>
          <Link className="btn btn-dark" href="/programs">
            Semua program <ArrowUpRight />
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
            <ArrowUpRight />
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
                  <span>DAKAURI</span>
                  {cover ? (
                    <img className="film-photo" src={cover.url} alt="" loading="lazy" />
                  ) : i % 2 === 0 ? (
                    <img src={`/3d/${motifs[(i / 2) % 4]}.webp`} alt="" loading="lazy" />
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
              Buka dokumentasi <ArrowUpRight />
            </Link>
          </div>
        </div>
      </section>

      <section className="home-section impact-section" id="dampak" data-nav-tone="light">
        <div className="section-line">
          <h2>Dampak program</h2>
          <Link className="btn btn-outline" href="/programs?isFeatured=true">
            Portofolio dampak <ArrowUpRight />
          </Link>
        </div>
        {impactSummary.length ? (
          <div className="impact-grid">
            {impactSummary.slice(0, 6).map((m) => (
              <article key={m.metricId}>
                <small>{m.year}</small>
                <p>
                  <strong>{formatNumberId(m.value)}</strong> {m.unit}
                </p>
                <h3>{m.metricName}</h3>
                <details>
                  <summary>
                    Sumber data <ChevronDown size={16} />
                  </summary>
                  <Link href={`/programs/${m.programSlug}`}>{m.programTitle}</Link>
                  <p>{m.dataSource}</p>
                </details>
              </article>
            ))}
          </div>
        ) : (
          <p>Data dampak belum tersedia.</p>
        )}
      </section>

      <section className="home-section story-section" data-nav-tone="light">
        <div className="section-line">
          <h2>Kabar dari lapangan</h2>
          <Link className="btn btn-outline" href="/news">
            Semua berita <ArrowUpRight />
          </Link>
        </div>
        {latestNews.length ? (
          latestNews.map((n) => (
            <Link className="home-row" key={n.contentId} href={`/news/${n.slug}`}>
              {n.featuredImage && (
                <img
                  src={n.featuredImage.url}
                  alt={n.featuredImage.alt}
                  loading="lazy"
                  width={n.featuredImage.width}
                  height={n.featuredImage.height}
                />
              )}
              <div>
                <p>
                  {n.category} · <time dateTime={n.publishDate}>{formatDateId(n.publishDate)}</time>
                </p>
                <h3>{n.title}</h3>
              </div>
              <ArrowUpRight />
            </Link>
          ))
        ) : (
          <p>Belum ada berita yang diterbitkan.</p>
        )}
      </section>
      <section className="home-section next-event" data-nav-tone="light">
        <div>
          <p>Agenda terdekat</p>
          <h2>{upcomingAgenda?.title ?? "Belum ada agenda mendatang"}</h2>
          {upcomingAgenda && (
            <>
              <p>
                <CalendarDays />
                {formatDateTimeWib(upcomingAgenda.eventDateTime)}
              </p>
              <p>
                <MapPin />
                {upcomingAgenda.location} · {upcomingAgenda.divisionName}
              </p>
            </>
          )}
        </div>
        <Link className="btn btn-primary" href="/agendas">
          Lihat agenda <ArrowUpRight />
        </Link>
      </section>
      <section className="home-section connect" data-nav-tone="dark">
        <h2>Ikut ambil bagian</h2>
        <p>
          {slogan && slogan !== headline
            ? slogan
            : profile?.vision || "Kenali kegiatan UKM DAKAURI dan peluang kemitraan."}
        </p>
        <div className="home-buttons">
          <Link className="btn btn-light" href="/join">
            Info rekrutmen <ArrowUpRight />
          </Link>
          <Link className="btn btn-dark" href="/partnership">
            Jadi mitra <ArrowUpRight />
          </Link>
        </div>
      </section>
    </HomeMotion>
  );
}
