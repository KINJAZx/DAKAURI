import { splitDivisionName } from "@/lib/divisionName";

const key = (text: string) => text.trim().toLowerCase().replace(/\s+/g, " ");

export const isBoard = (divisionName: string) => splitDivisionName(divisionName).short?.toLowerCase() === "bph";

/** Ketua, wakil ketua, sekretaris, bendahara, then the rest. */
function boardRank(position: string) {
  const found = [/^wakil/i, /^ketua/i, /^sekretaris/i, /^bendahara/i].findIndex((r) => r.test(position.trim()));
  return [1, 0, 2, 3][found] ?? 4;
}

/** "Sekretaris 2" is number 2 of "Sekretaris". Years such as 2024/2025 stay part of the title. */
export function splitPosition(position: string) {
  const [, title, number] = /^(.*\S)\s+(\d{1,2})$/.exec(position.trim()) ?? [];
  return title ? { title, number: Number(number) } : { title: position.trim(), number: null };
}

/**
 * Officers who hold the same position share one seat, and so one photo.
 * Numbered positions also share a seat, until one of them gets a photo of its own.
 */
export function boardSeats<O extends { position: string }, T extends { position: string }>(officers: O[], photos: T[]) {
  const placed = photos.filter((t) => t.position.trim());
  const own = new Set(placed.map((t) => key(t.position)));
  const seats = new Map<string, { title: string; officers: O[]; team: T | null }>();
  const seatOf = (title: string) => {
    const seat = seats.get(key(title)) ?? { title, officers: [], team: null };
    seats.set(key(title), seat);
    return seat;
  };
  for (const o of officers) {
    seatOf(own.has(key(o.position)) ? o.position.trim() : splitPosition(o.position).title).officers.push(o);
  }
  for (const t of placed) seatOf(t.position.trim()).team = t;
  const number = (position: string) => splitPosition(position).number ?? 0;
  for (const seat of seats.values()) seat.officers.sort((a, b) => number(a.position) - number(b.position));
  return [...seats.values()].sort(
    (a, b) => boardRank(a.title) - boardRank(b.title) || number(a.title) - number(b.title)
  );
}
