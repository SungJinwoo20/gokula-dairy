import { describe, expect, it } from "vitest";

import {
  billTotals,
  buildBillsCsv,
  buildStatement,
  monthOptions,
  resolveMonth,
  type BillRow,
} from "@/lib/owner";

const rows: BillRow[] = [
  {
    household_id: "a",
    name: "Khan",
    litres_per_day: 1,
    delivered_days: 6,
    paused_days: 5,
    litres: 6,
    amount: 336,
  },
  {
    household_id: "b",
    name: "Reddy, R",
    litres_per_day: 2,
    delivered_days: 11,
    paused_days: 3,
    litres: 22,
    amount: 1232,
  },
];

describe("owner page", () => {
  it("opens on Dec 2026 by default", () => {
    expect(resolveMonth(undefined)).toBe("2026-12");
    expect(resolveMonth("nonsense")).toBe("2026-12");
    expect(resolveMonth("2026-11")).toBe("2026-11");
    expect(monthOptions("2026-12-13").slice(0, 2)).toEqual(["2026-12", "2026-11"]);
  });

  it("adds up the totals row", () => {
    expect(billTotals(rows)).toEqual({
      delivered_days: 17,
      paused_days: 8,
      litres: 28,
      amount: 1568,
    });
  });

  it("builds the CSV with a totals row", () => {
    expect(buildBillsCsv(rows)).toBe(
      [
        "Household,Litres/day,Delivered days,Paused days,Litres,Bill (Rs)",
        "Khan,1,6,5,6,336",
        '"Reddy, R",2,11,3,22,1232',
        "Total,,17,8,28,1568",
        "",
      ].join("\r\n"),
    );
  });

  it("builds a day-by-day statement charging only delivered days", () => {
    const statement = buildStatement(
      [
        { delivery_date: "2026-12-01", status: "delivered", litres: 2 },
        { delivery_date: "2026-12-02", status: "missed", litres: 2 },
      ],
      [{ start_date: "2026-12-03", end_date: "2026-12-04" }],
      "2026-12",
      "2026-12-13",
      56,
    );
    expect(statement).toEqual([
      { date: "2026-12-01", status: "Delivered", litres: 2, amount: 112 },
      { date: "2026-12-02", status: "Missed", litres: 0, amount: 0 },
      { date: "2026-12-03", status: "Paused", litres: 0, amount: 0 },
      { date: "2026-12-04", status: "Paused", litres: 0, amount: 0 },
    ]);
  });
});
