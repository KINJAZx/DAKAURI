export const PROGRAM_STATUS_LABELS: Record<string, string> = {
  Planned: "Direncanakan",
  "In Progress": "Berjalan",
  Completed: "Selesai",
};

export const PUBLISH_STATUS_LABELS: Record<string, string> = {
  Draft: "Draf",
  Published: "Terbit",
};

export const INQUIRY_TYPE_LABELS: Record<string, string> = {
  Sponsorship: "Sponsorship",
  CSR: "CSR",
  Collaboration: "Kolaborasi",
  Media: "Media",
  Feedback: "Kritik dan Saran",
  Other: "Lainnya",
};

export const MESSAGE_STATUS_LABELS: Record<string, string> = {
  New: "Baru",
  "In Progress": "Diproses",
  Resolved: "Selesai",
  Anonymized: "Dianonimkan",
};

export const RECRUITMENT_STATUS_LABELS: Record<string, string> = {
  Open: "Dibuka",
  Closed: "Ditutup",
};

export const ADMIN_ROLE_LABELS: Record<string, string> = {
  SuperAdmin: "SuperAdmin",
  Editor: "Editor",
};

export function formatDateId(dateInput: string | Date): string {
  const d = typeof dateInput === "string" ? new Date(`${dateInput}T00:00:00Z`) : dateInput;
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(d);
}

export function formatDateTimeWib(dateInput: string | Date): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return `${new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
    hour12: false,
  }).format(d)} WIB`;
}

export function formatWib(dateInput: string | Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", ...options }).format(new Date(dateInput));
}

/** Counts calendar days in WIB, so an event tomorrow morning is "Besok" late in the evening too. */
export function daysUntilLabel(dateInput: string | Date, now: Date = new Date()): string | null {
  const wibDay = (d: Date) => Math.floor((d.getTime() + 7 * 3_600_000) / 86_400_000);
  const days = wibDay(new Date(dateInput)) - wibDay(now);
  if (!(days >= 0)) return null;
  return days === 0 ? "Hari ini" : days === 1 ? "Besok" : `${days} hari lagi`;
}

export function formatNumberId(value: string | number): string {
  const n = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(n)) return String(value);
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);
}

export function buildWhatsappUrl(
  whatsappNumber: string | null | undefined,
  messageTemplate: string | null | undefined
): string | null {
  if (!whatsappNumber) return null;
  const digits = whatsappNumber.replace(/[^\d]/g, "");
  if (digits.length < 8) return null;
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  const text = messageTemplate?.trim();
  return text
    ? `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${normalized}`;
}
