import { describe, expect, it } from "vitest";

import { buildRound, roundProgress, searchStops, tabOf } from "@/lib/staff-round";

const today = "2026-12-13";
const households = [
  { id: "a", name: "Bhat", area: "Vijayanagar", litres_per_day: 1 },
  { id: "b", name: "Gowda", area: "Vijayanagar", litres_per_day: 1.5 },
  { id: "c", name: "Iyer", area: "Vijayanagar", litres_per_day: 2 },
  { id: "d", name: "Khan", area: "Vijayanagar", litres_per_day: 1 },
];
const stops = buildRound(
  households,
  [
    { household_id: "a", status: "delivered" },
    { household_id: "b", status: "missed" },
  ],
  [{ household_id: "d", start_date: "2026-12-13", end_date: "2026-12-14" }],
  today,
);

describe("staff round", () => {
  it("marks a household paused when today is inside one of its pauses", () => {
    expect(stops.map((s) => s.state)).toEqual(["delivered", "missed", "pending", "paused"]);
  });

  it("does not pause a household for another household's pause or other dates", () => {
    const other = buildRound(
      households,
      [],
      [{ household_id: "d", start_date: "2026-12-14", end_date: "2026-12-16" }],
      today,
    );
    expect(other.every((s) => s.state === "pending")).toBe(true);
  });

  it("puts delivered and missed under Done", () => {
    expect(stops.map((s) => tabOf(s.state))).toEqual(["done", "done", "pending", "paused"]);
  });

  it("counts x of y done without paused households", () => {
    expect(roundProgress(stops)).toEqual({ done: 2, total: 3 });
  });

  it("searches by name", () => {
    expect(searchStops(stops, " gow ").map((s) => s.name)).toEqual(["Gowda"]);
  });
});
