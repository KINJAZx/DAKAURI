import Link from "next/link";
import { Clock, MapPin, Users } from "lucide-react";
import { daysUntilLabel, formatWib } from "@/lib/labels";

export type HomeAgenda = {
  title: string;
  eventDateTime: string;
  location: string;
  divisionName: string;
};

/** The next activity: a large date, how soon it is, then when, where and who. */
export function AgendaCard({ agenda, now }: { agenda: HomeAgenda | null; now?: Date }) {
  const soon = agenda && daysUntilLabel(agenda.eventDateTime, now);
  const date = (options: Intl.DateTimeFormatOptions) => formatWib(agenda!.eventDateTime, options);
  return (
    <section className="agenda-card" aria-labelledby="agenda-title" data-empty={!agenda}>
      <h2 id="agenda-title">{agenda ? "Agenda terdekat" : "Belum ada agenda mendatang"}</h2>
      <img className="agenda-art" src="/3d/agenda.webp" alt="" loading="lazy" width="1440" height="1240" />
      {agenda && (
        <>
          <div className="agenda-date" aria-hidden="true">
            <b className="poster-type">{date({ day: "numeric" })}</b>
            <p>
              {soon && <span>{soon}</span>}
              {date({ weekday: "long" })}
              <br />
              {date({ month: "long", year: "numeric" })}
            </p>
          </div>
          <h3>{agenda.title}</h3>
          <ul>
            <li>
              <Clock aria-hidden="true" />
              <time dateTime={agenda.eventDateTime}>
                <span className="sr-only">
                  {date({ weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                  {soon && `, ${soon.toLowerCase()}`},{" "}
                </span>
                Pukul {date({ hour: "2-digit", minute: "2-digit", hour12: false })} WIB
              </time>
            </li>
            <li>
              <MapPin aria-hidden="true" />
              {agenda.location}
            </li>
            <li>
              <Users aria-hidden="true" />
              {agenda.divisionName}
            </li>
          </ul>
        </>
      )}
      <Link className="btn btn-primary" href="/agendas">
        Lihat agenda
      </Link>
    </section>
  );
}
