import { splitDivisionName } from "@/lib/divisionName";

const key = (text: string) => text.trim().toLowerCase().replace(/\s+/g, " ");

export const isBoard = (divisionName: string) => splitDivisionName(divisionName).short?.toLowerCase() === "bph";

/** Ketua, wakil ketua, sekretaris, bendahara, then the rest. */
function boardRank(position: string) {
  const found = [/^wakil/i, /^ketua/i, /^sekretaris/i, /^bendahara/i].findIndex((r) => r.test(position.trim()));
  return [1, 0, 2, 3][found] ?? 4;
}

/** Officers who hold the same position share one seat, and so one photo. */
export function boardSeats<O extends { position: string }, T extends { position: string }>(officers: O[], photos: T[]) {
  const seats = new Map<string, { title: string; officers: O[]; team: T | null }>();
  for (const o of officers) {
    const seat = seats.get(key(o.position));
    if (seat) seat.officers.push(o);
    else seats.set(key(o.position), { title: o.position.trim(), officers: [o], team: null });
  }
  for (const t of photos) {
    if (!t.position.trim()) continue;
    const seat = seats.get(key(t.position));
    if (seat) seat.team = t;
    else seats.set(key(t.position), { title: t.position.trim(), officers: [], team: t });
  }
  return [...seats.values()].sort((a, b) => boardRank(a.title) - boardRank(b.title));
}
