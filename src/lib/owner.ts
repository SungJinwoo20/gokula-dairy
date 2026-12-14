import { addDays, monthStart, nextMonthStart } from "@/lib/format";
import { buildDeliveryDays, type DayStatus, type PauseRange } from "@/lib/pauses";

/** Month the owner page opens on, as "YYYY-MM". */
export const DEFAULT_MONTH = "2026-12";

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export function resolveMonth(value: string | undefined): string {
  return value && MONTH_PATTERN.test(value) ? value : DEFAULT_MONTH;
}

/** The last 12 months, newest first, ending at this month or the default month if that is later. */
export function monthOptions(today: string): string[] {
  const thisMonth = today.slice(0, 7);
  let month = thisMonth > DEFAULT_MONTH ? thisMonth : DEFAULT_MONTH;
  const months: string[] = [];
  for (let i = 0; i < 12; i += 1) {
    months.push(month);
    month = addDays(`${month}-01`, -1).slice(0, 7);
  }
  return months;
}

export interface BillRow {
  household_id: string;
  name: string;
  litres_per_day: number;
  delivered_days: number;
  paused_days: number;
  litres: number;
  amount: number;
}

export function billTotals(rows: BillRow[]) {
  return rows.reduce(
    (sum, row) => ({
      delivered_days: sum.delivered_days + row.delivered_days,
      paused_days: sum.paused_days + row.paused_days,
      litres: sum.litres + row.litres,
      amount: sum.amount + row.amount,
    }),
    { delivered_days: 0, paused_days: 0, litres: 0, amount: 0 },
  );
}

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function buildBillsCsv(rows: BillRow[]): string {
  const totals = billTotals(rows);
  const lines: (string | number)[][] = [
    ["Household", "Litres/day", "Delivered days", "Paused days", "Litres", "Bill (Rs)"],
    ...rows.map((row) => [
      row.name,
      row.litres_per_day,
      row.delivered_days,
      row.paused_days,
      row.litres,
      row.amount,
    ]),
    ["Total", "", totals.delivered_days, totals.paused_days, totals.litres, totals.amount],
  ];
  return `${lines.map((line) => line.map(csvCell).join(",")).join("\r\n")}\r\n`;
}

export interface StatementRow {
  date: string;
  status: DayStatus;
  litres: number;
  amount: number;
}

/** Day-by-day statement for one month, oldest first. Only delivered days carry litres and rupees. */
export function buildStatement(
  deliveries: { delivery_date: string; status: string; litres: number }[],
  pauses: PauseRange[],
  yearMonth: string,
  today: string,
  ratePerLitre: number,
): StatementRow[] {
  const firstDay = monthStart(`${yearMonth}-01`);
  const lastDay = addDays(nextMonthStart(firstDay), -1);
  const litresByDate = new Map(deliveries.map((d) => [d.delivery_date, d.litres]));
  return buildDeliveryDays(deliveries, pauses, firstDay, today < lastDay ? today : lastDay)
    .filter((day) => day.date >= firstDay && day.date <= lastDay)
    .toReversed()
    .map((day) => {
      const litres = day.status === "Delivered" ? (litresByDate.get(day.date) ?? 0) : 0;
      return { date: day.date, status: day.status, litres, amount: litres * ratePerLitre };
    });
}
