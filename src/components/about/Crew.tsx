import type { CSSProperties } from "react";
import type { getPublicOrganizationData } from "@/lib/services/publicData";
import { boardSeats, isBoard, splitPosition } from "@/lib/crew";
import { splitDivisionName } from "@/lib/divisionName";
import { CrewMembers } from "./CrewMembers";
import { CrewFigure, Ridge, TeamScene, type CrewPicture } from "./CrewScene";

type Data = Extract<Awaited<ReturnType<typeof getPublicOrganizationData>>, { data: unknown }>["data"];
type Division = Data["divisions"][number];
type Officer = Data["officers"][number];
type Team = Data["teamPhotos"][number];

const teamPicture = (team: Team | null | undefined): CrewPicture | null => (team ? { ...team, ...team.photo } : null);

/** A portrait from the officer form still has its background, so it fills the sun. */
function portrait(officers: Officer[]): CrewPicture | null {
  for (const o of officers) {
    if ("photo" in o && o.photo) return { ...o.photo, isCutout: false, widthPct: 100, offsetX: 0, offsetY: 0 };
  }
  return null;
}

/** "1. Name" when several numbered officers share a seat, otherwise the name alone. */
function seatName(officer: Officer, shared: boolean) {
  const { number } = splitPosition(officer.position);
  return shared && number ? `${number}. ${officer.name}` : officer.name;
}

/** One wide stage for the daily board: a sun per position and one ridge in front of everybody. */
function BoardStage({ division, officers, photos }: { division: Division; officers: Officer[]; photos: Team[] }) {
  const seats = boardSeats(officers, photos);
  return (
    <section className="crew-board" aria-labelledby={`divisi-${division.divisionId}`}>
      <div className="board-head">
        <h3 id={`divisi-${division.divisionId}`}>{splitDivisionName(division.name).full}</h3>
        <p>{division.description}</p>
      </div>
      {seats.length === 0 ? (
        <p className="crew-empty">Belum ada pengurus pada periode ini.</p>
      ) : (
        <ul style={{ "--seats": seats.length } as CSSProperties} data-many={seats.length > 4}>
          {seats.map((seat) => (
            <li key={seat.title}>
              <div className="seat">
                <CrewFigure picture={teamPicture(seat.team) ?? portrait(seat.officers)} />
                <Ridge />
              </div>
              <div className="seat-name">
                <h4>{seat.title}</h4>
                {seat.officers.map((o) => (
                  <p key={o.officerId}>{seatName(o, seat.officers.length > 1)}</p>
                ))}
                {seat.officers.length === 0 && <p>Nama menyusul</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function TeamPoster({ division, officers, photo }: { division: Division; officers: Officer[]; photo?: Team }) {
  const { short, full } = splitDivisionName(division.name);
  return (
    <li className="crew-team">
      <TeamScene name={short ?? full} picture={teamPicture(photo)} />
      <div className="team-info">
        {short && <p className="poster-type">{full}</p>}
        <p>{division.description}</p>
      </div>
      {officers.length > 0 ? (
        <CrewMembers members={officers} />
      ) : (
        !photo && <p className="crew-empty">Belum ada pengurus pada periode ini.</p>
      )}
    </li>
  );
}

/** Divisi dan pengurus: the board first, then one poster per division. */
export function Crew({ divisions, officers, teamPhotos }: Pick<Data, "divisions" | "officers" | "teamPhotos">) {
  const board = divisions.find((d) => isBoard(d.name));
  const teams = divisions.filter((d) => d !== board);
  const of = <T extends { divisionId: number }>(rows: T[], d: Division) => rows.filter((r) => r.divisionId === d.divisionId);
  return (
    <div className="crew">
      <noscript>
        <style>{".crew-members li{display:block!important}.crew-more{display:none!important}"}</style>
      </noscript>
      {board && <BoardStage division={board} officers={of(officers, board)} photos={of(teamPhotos, board)} />}
      {teams.length > 0 && (
        <ul className="crew-teams">
          {teams.map((d) => (
            <TeamPoster
              key={d.divisionId}
              division={d}
              officers={of(officers, d)}
              photo={of(teamPhotos, d).find((t) => !t.position.trim())}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
