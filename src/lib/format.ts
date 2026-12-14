export const PRICE_PER_LITRE = 56;
export const TIME_ZONE = "Asia/Kolkata";

const rupeeFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const dayFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: TIME_ZONE,
});

/** 1736 -> "Rs 1,736" (Indian digit grouping). */
export function formatRupees(amount: number): string {
  return `Rs ${rupeeFormatter.format(amount)}`;
}

/** "2026-12-05" or a Date -> "5 Dec", always in Asia/Kolkata. */
export function formatDay(value: string | Date): string {
  return dayFormatter.format(typeof value === "string" ? new Date(value) : value);
}

export function billFor(litres: number): number {
  return litres * PRICE_PER_LITRE;
}

/** Dates below are plain "YYYY-MM-DD" strings, which compare correctly as text. */
const isoDayFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: TIME_ZONE,
});
const DAY_MS = 86_400_000;

function toUtcMs(ymd: string): number {
  return Date.parse(`${ymd}T00:00:00Z`);
}

/** Today's date in Asia/Kolkata as "YYYY-MM-DD". */
export function todayInIndia(now: Date = new Date()): string {
  return isoDayFormatter.format(now);
}

export function addDays(ymd: string, days: number): string {
  return new Date(toUtcMs(ymd) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Number of days from start to end, counting both. */
export function daysInclusive(start: string, end: string): number {
  return Math.round((toUtcMs(end) - toUtcMs(start)) / DAY_MS) + 1;
}

export function monthStart(ymd: string): string {
  return `${ymd.slice(0, 7)}-01`;
}

export function nextMonthStart(ymd: string): string {
  return monthStart(addDays(monthStart(ymd), 31));
}

/** "5-9 Dec", "28 Dec-3 Jan", or "5 Dec" for a single day. */
export function formatDayRange(start: string, end: string): string {
  if (start === end) return formatDay(start);
  if (start.slice(0, 7) === end.slice(0, 7))
    return `${Number(start.slice(8, 10))}-${formatDay(end)}`;
  return `${formatDay(start)}-${formatDay(end)}`;
}

export function formatLitres(litres: number): string {
  return `${litres} ${litres === 1 ? "litre" : "litres"}`;
}

export function formatDays(days: number): string {
  return `${days} ${days === 1 ? "day" : "days"}`;
}

const weekdayFormatter = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: TIME_ZONE });

/** "2026-12-13" -> "Sunday, 13 Dec". */
export function formatWeekdayDay(ymd: string): string {
  return `${weekdayFormatter.format(new Date(ymd))}, ${formatDay(ymd)}`;
}

const monthFormatter = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});
const longMonthFormatter = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: TIME_ZONE,
});

/** "2026-12" -> "Dec 2026". */
export function formatMonth(yearMonth: string): string {
  return monthFormatter.format(new Date(`${yearMonth}-01`));
}

/** "2026-12" -> "December 2026". */
export function formatLongMonth(yearMonth: string): string {
  return longMonthFormatter.format(new Date(`${yearMonth}-01`));
}
