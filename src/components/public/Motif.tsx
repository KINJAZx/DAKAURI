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

/** Rice terrace edge between two chapters. The space above the first ridge stays clear, so the surface
    above shows through. The last fill must match the surface below. */
const ridges = [
  "M0 48C200 18 440 6 690 34C930 62 1200 62 1440 20",
  "M0 82C200 44 430 26 690 62C940 98 1210 92 1440 44",
  "M0 116C210 70 440 54 700 92C960 132 1180 128 1440 66",
  "M0 150C250 96 470 82 760 118C1010 150 1200 168 1440 96",
];

export function TerraceEdge({ fills }: { fills: string[] }) {
  return (
    <svg className="terrace-edge" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
      {fills.map((fill, i) => (
        <path key={fill} fill={fill} d={`${ridges[i]}V160H0Z`} />
      ))}
    </svg>
  );
}
