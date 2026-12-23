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
