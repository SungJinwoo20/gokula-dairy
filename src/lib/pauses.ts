import { addDays, daysInclusive, formatDayRange, formatDays, formatRupees } from "@/lib/format";

export interface PauseRange {
  start_date: string;
  end_date: string;
}

export interface DeliveryRow {
  delivery_date: string;
  status: string;
}

export type DayStatus = "Delivered" | "Missed" | "Paused";

export interface DeliveryDay {
  date: string;
  status: DayStatus;
}

/** Returns a friendly message when the pause is not allowed, or null when it is fine. */
export function validatePause(
  start: string | undefined,
  end: string | undefined,
  today: string,
  existing: PauseRange[],
): string | null {
  if (!start || !end) return "Please choose a start date and an end date.";
  if (start < addDays(today, 1)) {
    return "A pause can start from tomorrow onwards. Please pick a later start date.";
  }
  if (end < start) return "The end date cannot be before the start date.";
  const clash = existing.find((p) => start <= p.end_date && end >= p.start_date);
  if (clash) {
    return `These dates overlap a pause you already have (${formatDayRange(clash.start_date, clash.end_date)}). Please pick different dates.`;
  }
  return null;
}

export function pauseSavedMessage(
  start: string,
  end: string,
  litresPerDay: number,
  ratePerLitre: number,
): string {
  const days = daysInclusive(start, end);
  const saved = formatRupees(days * litresPerDay * ratePerLitre);
  return `Paused ${formatDayRange(start, end)} (${formatDays(days)}). You will not be charged about ${saved}.`;
}

export type ResumeAction = "delete" | "end-today" | "none";

/** Not started yet: remove it. Active today: end it today so deliveries resume tomorrow. */
export function resumeAction(pause: PauseRange, today: string): ResumeAction {
  if (pause.start_date > today) return "delete";
  if (pause.end_date > today) return "end-today";
  return "none";
}

/** This month's days up to today: recorded deliveries plus paused days without a delivery. */
export function buildDeliveryDays(
  deliveries: DeliveryRow[],
  pauses: PauseRange[],
  firstDay: string,
  today: string,
): DeliveryDay[] {
  const byDate = new Map<string, DayStatus>();
  for (const pause of pauses) {
    const from = pause.start_date > firstDay ? pause.start_date : firstDay;
    const to = pause.end_date < today ? pause.end_date : today;
    for (let day = from; day <= to; day = addDays(day, 1)) byDate.set(day, "Paused");
  }
  for (const row of deliveries) {
    byDate.set(row.delivery_date, row.status === "delivered" ? "Delivered" : "Missed");
  }
  return [...byDate.entries()]
    .map(([date, status]) => ({ date, status }))
    .toSorted((a, b) => (a.date < b.date ? 1 : -1));
}
