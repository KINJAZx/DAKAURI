"use client";

import { useId, useState } from "react";

export interface Member {
  officerId: number;
  name: string;
  position: string;
  photo?: { url: string; alt: string; width: number; height: number };
}

/** Portraits once somebody has one, else a closed list of names. Phones start with three portraits. */
export function CrewMembers({ members }: { members: Member[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (members.length === 0) return null;
  if (!members.some((m) => m.photo)) {
    return (
      <details className="crew-names">
        <summary>Daftar pengurus</summary>
        <ul>
          {members.map((m) => (
            <li key={m.officerId}>
              <b>{m.name}</b>
              <span>{m.position}</span>
            </li>
          ))}
        </ul>
      </details>
    );
  }
  return (
    <>
      <ul className="crew-members" id={id} data-open={open}>
        {members.map((m) => (
          <li key={m.officerId}>
            {m.photo ? (
              <img src={m.photo.url} alt={m.photo.alt} width={m.photo.width} height={m.photo.height} loading="lazy" />
            ) : (
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="43" r="17" />
                <path d="M16 100C16 78 30 67 50 67S84 78 84 100Z" />
              </svg>
            )}
            <b>{m.name}</b>
            <span>{m.position}</span>
          </li>
        ))}
      </ul>
      {members.length > 3 && (
        <button className="crew-more" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {open ? "Tampilkan lebih sedikit" : `Lihat semua ${members.length} anggota`}
        </button>
      )}
    </>
  );
}
