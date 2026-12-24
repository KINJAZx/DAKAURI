import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { formatNumberId } from "@/lib/labels";
import { programArt } from "@/components/public/programArt";
import type { getPublicHomeData } from "@/lib/services/publicData";

type Program = Awaited<ReturnType<typeof getPublicHomeData>>["featuredPrograms"][number];

/** One featured program: its 3D object, its name and up to three sourced figures. */
export function ImpactBand({ program }: { program: Program }) {
  const figures = program.metrics.slice(0, 3);
  const more = program.metrics.length - figures.length;
  const sameYear = figures.every((m) => m.year === figures[0].year);
  const art = programArt(program.slug);
  const cut = program.title.indexOf(": ");
  const href = `/programs/${program.slug}`;
  return (
    <li className="impact-band">
      {art ? (
        <img className="band-art" src={`/3d/${art}.webp`} alt="" loading="lazy" width="1440" height="1240" />
      ) : (
        program.cover && (
          <img className="band-cover" src={program.cover.url} alt={program.cover.alt} loading="lazy" />
        )
      )}
      <div className="band-name">
        {cut > 0 && <p>{program.title.slice(0, cut)}</p>}
        <h3>
          <Link href={href}>{cut > 0 ? program.title.slice(cut + 2) : program.title}</Link>
        </h3>
        <details>
          <summary>
            Sumber data {sameYear && figures[0].year} <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <ul>
            {figures.map((m) => (
              <li key={m.metricId}>
                <b>
                  {m.metricName}, {m.year}
                </b>
                {m.dataSource}
              </li>
            ))}
          </ul>
        </details>
        {more > 0 && <Link href={href}>Lihat {more} angka lainnya</Link>}
      </div>
      {figures.map((m) => {
        const value = formatNumberId(m.value);
        return (
          <p className="band-figure" key={m.metricId} data-long={value.length > 6}>
            <strong className="poster-type">{value}</strong> <b>{m.unit}</b>{" "}
            <span>
              {m.metricName}
              {!sameYear && `, ${m.year}`}
            </span>
          </p>
        );
      })}
    </li>
  );
}
