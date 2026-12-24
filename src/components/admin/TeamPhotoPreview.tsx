"use client";

import type { CSSProperties } from "react";
import { CrewFigure, Ridge, TeamScene, type CrewPicture } from "@/components/about/CrewScene";
import { isBoard } from "@/lib/crew";
import { splitDivisionName } from "@/lib/divisionName";

/** The poster as Tentang kami will show it, before saving. The file comes from the admin route, so consent is not needed yet. */
export function TeamPhotoPreview({ form, divisions }: { form: Record<string, unknown>; divisions: Array<{ divisionId: number; name: string }> }) {
  const division = divisions.find((d) => String(d.divisionId) === String(form.divisionId))?.name ?? "";
  const picture: CrewPicture | null = form.photoId
    ? {
        url: `/api/v1/admin/media/${Number(form.photoId)}`,
        alt: String(form.photoAlt ?? ""),
        isCutout: Boolean(form.isCutout),
        widthPct: Number(form.widthPct),
        offsetX: Number(form.offsetX),
        offsetY: Number(form.offsetY),
      }
    : null;
  const { short, full } = splitDivisionName(division);
  const board = isBoard(division);
  return (
    <figure className="sm:col-span-2">
      <figcaption className="text-xs font-bold text-canopy">Pratinjau di Tentang kami</figcaption>
      <div className={`crew mt-1.5 font-display font-extrabold [font-stretch:75%] ${board ? "max-w-[300px]" : "max-w-[520px]"}`}>
        {board ? (
          <div className="crew-board">
            <ul style={{ "--seats": 1, "--u": "1cqw" } as CSSProperties}>
              <li>
                <div className="seat">
                  <CrewFigure picture={picture} />
                  <Ridge />
                </div>
                <div className="seat-name">
                  <h4>{String(form.position || "Isi jabatan")}</h4>
                </div>
              </li>
            </ul>
          </div>
        ) : (
          <div className="crew-team">
            <TeamScene name={short ?? (full || "Divisi")} picture={picture} />
          </div>
        )}
      </div>
    </figure>
  );
}
