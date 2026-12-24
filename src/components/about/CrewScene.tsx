import type { CSSProperties } from "react";
import { TerraceEdge } from "@/components/public/Motif";
import "./crew.css";

export interface CrewPicture {
  url: string;
  alt: string;
  width?: number;
  height?: number;
  isCutout: boolean;
  widthPct: number;
  offsetX: number;
  offsetY: number;
}

export const Ridge = () => <TerraceEdge fills={["#8fd98a", "#1f9457", "#087749", "#032d22"]} />;

/** People in front of the landscape. The three numbers are the size and place set in the CMS. */
export function CrewFigure({ picture, team = false }: { picture: CrewPicture | null; team?: boolean }) {
  if (!picture) {
    return team ? (
      <svg className="crew-shape" viewBox="0 0 200 100" aria-hidden="true">
        {[34, 100, 166].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i === 1 ? 0 : 12})`}>
            <circle cy="19" r="15" />
            <path d="M-31 100C-31 58-19 40 0 40S31 58 31 100Z" />
          </g>
        ))}
      </svg>
    ) : (
      <svg className="crew-shape" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="35" r="17" />
        <path d="M14 100C14 72 29 58 50 58S86 72 86 100Z" />
      </svg>
    );
  }
  const place = { "--w": picture.widthPct, "--x": picture.offsetX, "--y": picture.offsetY } as CSSProperties;
  return (
    <img
      className={picture.isCutout ? "crew-figure" : "crew-full"}
      style={picture.isCutout ? place : undefined}
      src={picture.url}
      alt={picture.alt}
      width={picture.width}
      height={picture.height}
      loading="lazy"
    />
  );
}

/** The poster picture: the name of the division stands behind its team. */
export function TeamScene({ name, picture }: { name: string; picture: CrewPicture | null }) {
  // Seven letters fill the poster at 35% of its width. A longer name shrinks to fit
  const size = Math.max(9, Math.min(35, 245 / name.length));
  return (
    <div className="team-scene" data-full={picture ? !picture.isCutout : undefined}>
      <h3 style={{ "--name": size } as CSSProperties}>{name}</h3>
      <CrewFigure picture={picture} team />
      <Ridge />
    </div>
  );
}
