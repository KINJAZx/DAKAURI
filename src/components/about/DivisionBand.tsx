import { objectImage } from "@/components/public/objectImage";
import type { getPublicOrganizationData } from "@/lib/services/publicData";

type Data = Extract<Awaited<ReturnType<typeof getPublicOrganizationData>>, { data: unknown }>["data"];

const objects: Record<string, string> = {
  bph: "kabar",
  kwu: "usaha",
  sosmas: "peduli",
  psdm: "tunas",
  kominfo: "kamera",
};

/** "Kewirausahaan (KWU)" gives KWU and Kewirausahaan. A name without brackets stays whole. */
export function splitDivisionName(name: string) {
  const match = name.trim().match(/^(.+?)\s*\(([^()]{1,12})\)$/);
  return match ? { short: match[2].trim(), full: match[1] } : { short: null, full: name.trim() };
}

/** One division: its 3D object, its work and a portrait of every officer in the chosen period. */
export function DivisionBand({
  division,
  officers,
}: {
  division: Data["divisions"][number];
  officers: Data["officers"];
}) {
  const { short, full } = splitDivisionName(division.name);
  const object = objects[short?.toLowerCase() ?? ""] ?? "desa";
  return (
    <li className="division-band">
      <div className="division-about">
        <img
          className="division-art"
          sizes="(max-width: 599px) 41vw, (max-width: 1000px) 30vw, 22vw"
          {...objectImage(object)}
          alt=""
          loading="lazy"
          width="1440"
          height="1240"
        />
        <div>
          <h3 data-long={!short}>{short ?? full}</h3>
          {short && <p className="division-full poster-type">{full}</p>}
          <p className="division-job">{division.description}</p>
        </div>
      </div>
      {officers.length === 0 ? (
        <p className="division-empty">Belum ada pengurus pada periode ini.</p>
      ) : (
        <ul className="officer-grid" data-few={officers.length < 3}>
          {officers.map((o) => (
            <li key={o.officerId}>
              {"photo" in o && o.photo ? (
                <img
                  className="officer-photo"
                  src={o.photo.url}
                  alt={o.photo.alt}
                  width={o.photo.width}
                  height={o.photo.height}
                  loading="lazy"
                />
              ) : (
                <svg className="officer-photo" viewBox="0 0 100 116" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
                  <circle cx="50" cy="50" r="19" />
                  <path d="M12 116C12 90 28 77 50 77S88 90 88 116Z" />
                </svg>
              )}
              <div>
                <h4>{o.name}</h4>
                <p>{o.position}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
