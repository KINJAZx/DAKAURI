import Link from "next/link";
import { AtSign, Check, ChevronRight, Mail, MapPin } from "lucide-react";
import { socialLogos } from "@/components/public/SocialLinks";
import type { Block, Reply } from "@/lib/assistant/types";
import { daysUntilLabel, formatWib } from "@/lib/labels";

const contactIcons = { email: Mail, address: MapPin, social: AtSign };

function EventRow({ event }: { event: Extract<Block, { type: "events" }>["items"][number] }) {
  const soon = daysUntilLabel(event.startsAt);
  return (
    <li className="answer-event" data-rise>
      <time className="calendar-sheet" dateTime={event.startsAt}>
        <b className="poster-type">{formatWib(event.startsAt, { day: "numeric" })}</b>
        <span>{formatWib(event.startsAt, { month: "short", year: "numeric" })}</span>
      </time>
      <div>
        <strong>{event.title}</strong>
        <span>
          {formatWib(event.startsAt, { weekday: "long" })}, {formatWib(event.startsAt, { hour: "2-digit", minute: "2-digit" })} WIB
        </span>
        <span>{event.location}</span>
        {soon && <em>{soon}</em>}
      </div>
    </li>
  );
}

function AnswerBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "facts":
      return (
        <dl className="answer-facts">
          {block.items.map((f) => (
            <div key={f.label} data-rise>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      );
    case "steps":
      return (
        <ol className="answer-steps">
          {block.items.map((step) => (
            <li key={step} data-rise>
              {step}
            </li>
          ))}
        </ol>
      );
    case "checks":
      return (
        <ul className="answer-checks">
          {block.items.map((item) => (
            <li key={item} data-rise>
              <Check aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      );
    case "rows":
      return (
        <ul className="answer-rows">
          {block.items.map((row) => {
            const inside = (
              <>
                <span className="answer-row-text">
                  <strong>{row.title}</strong>
                  {row.note && <span>{row.note}</span>}
                </span>
                {row.tag && <span className="answer-tag">{row.tag}</span>}
                {row.href && <ChevronRight aria-hidden="true" />}
              </>
            );
            return (
              <li key={row.title} data-rise>
                {row.href ? <Link href={row.href}>{inside}</Link> : <div>{inside}</div>}
              </li>
            );
          })}
        </ul>
      );
    case "stats":
      return (
        <div className="answer-stats">
          <Link href={block.href} data-rise>
            {block.title}
            <ChevronRight aria-hidden="true" />
          </Link>
          <ul>
            {block.items.map((s) => (
              <li key={s.name} data-rise>
                <span className="answer-figure">
                  <b className="poster-type">{s.value}</b> {s.unit}
                </span>
                <span>{s.name}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    case "events":
      return (
        <ul className="answer-events">
          {block.items.map((e) => (
            <EventRow key={e.title + e.startsAt} event={e} />
          ))}
        </ul>
      );
    case "contacts":
      return (
        <ul className="answer-contacts">
          {block.items.map((c) => {
            const Icon = contactIcons[c.kind];
            const logo = c.kind === "social" ? socialLogos[c.label.trim().toLowerCase()] : undefined;
            const inside = (
              <>
                {logo ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {logo}
                  </svg>
                ) : (
                  <Icon aria-hidden="true" />
                )}
                <span>
                  <span>{c.label}</span>
                  <strong>{c.value}</strong>
                </span>
              </>
            );
            const outside = c.kind === "social" ? { target: "_blank", rel: "noopener noreferrer" } : {};
            return (
              <li key={c.label + c.value} data-rise>
                {c.href ? (
                  <a href={c.href} {...outside}>
                    {inside}
                  </a>
                ) : (
                  <div>{inside}</div>
                )}
              </li>
            );
          })}
        </ul>
      );
  }
}

/** One answer reads top to bottom: status, short text, its data, then one button. */
export function Answer({ reply }: { reply: Reply }) {
  return (
    <>
      {reply.status && (
        <span className="answer-status" data-on={reply.status.on} data-rise>
          {reply.status.label}
        </span>
      )}
      <p className="answer-text">
        {reply.text.split(" ").map((word, i) => (
          <span key={i} data-word>
            {i ? " " : ""}
            {word}
          </span>
        ))}
      </p>
      {reply.blocks?.map((block, i) => <AnswerBlock key={i} block={block} />)}
      {reply.action && (
        <Link href={reply.action.href} className="answer-action" data-rise>
          {reply.action.label}
          <ChevronRight aria-hidden="true" />
        </Link>
      )}
    </>
  );
}

/** The same answer as one sentence list for screen readers. */
export function spokenAnswer(reply: Reply): string {
  const parts = (reply.blocks ?? []).flatMap((b): string[] => {
    switch (b.type) {
      case "facts":
        return b.items.map((f) => `${f.label}: ${f.value}`);
      case "steps":
        return b.items.map((s, i) => `${i + 1}. ${s}`);
      case "checks":
        return b.items;
      case "rows":
        return b.items.map((r) => [r.title, r.tag, r.note].filter(Boolean).join(", "));
      case "stats":
        return [b.title, ...b.items.map((s) => `${s.value} ${s.unit}, ${s.name}`)];
      case "events":
        return b.items.map(
          (e) => `${e.title}, ${formatWib(e.startsAt, { dateStyle: "full", timeStyle: "short" })} WIB, ${e.location}`
        );
      case "contacts":
        return b.items.map((c) => `${c.label}: ${c.value}`);
    }
  });
  return [reply.status?.label, reply.text, ...parts].filter(Boolean).join(". ");
}
