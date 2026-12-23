import { formatNumberId } from "@/lib/labels";

const COLUMNS = 50;
const MAX_TILES = 800;
const TILE = "M.7 0H9.3V5A4.3 4.3 0 0 1 .7 5Z";

/** Draws a published figure as roof tiles. One tile is one unit until the figure passes 800. */
export function TileCount({ id, value, unit }: { id: number; value: string | number; unit: string }) {
  const total = Math.floor(Number(value));
  if (!Number.isFinite(total) || total < 1) return null;
  let each = 1;
  while (total / each > MAX_TILES) each *= 10;
  const tiles = Math.max(1, Math.floor(total / each));
  const rows = Math.ceil(tiles / COLUMNS);
  const full = Math.floor(tiles / COLUMNS);
  const rest = tiles % COLUMNS;
  const pattern = `genteng-${id}`;
  return (
    <div className="tile-count">
      <svg viewBox={`0 0 ${COLUMNS * 10} ${rows * 10}`} aria-hidden="true">
        <defs>
          <pattern id={pattern} width="10" height="10" patternUnits="userSpaceOnUse">
            <path d={TILE} fill="currentColor" />
          </pattern>
        </defs>
        {full > 0 && <rect width={COLUMNS * 10} height={full * 10} fill={`url(#${pattern})`} />}
        {rest > 0 && <rect y={full * 10} width={rest * 10} height="10" fill={`url(#${pattern})`} />}
      </svg>
      {each > 1 && (
        <small>
          1 genteng = {formatNumberId(each)} {unit}
        </small>
      )}
    </div>
  );
}

/** A tear-off calendar sheet. The full date stays in text beside it. */
export function CalendarSheet({ date }: { date: string | Date }) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", ...options }).format(d);
  return (
    <div className="calendar-sheet" aria-hidden="true">
      <span>{part({ month: "long" })}</span>
      <b className="poster-type">{part({ day: "numeric" })}</b>
      <span>{part({ weekday: "long" })}</span>
    </div>
  );
}
