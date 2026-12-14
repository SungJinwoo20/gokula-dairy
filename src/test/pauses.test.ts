import { describe, expect, it } from "vitest";

import { buildDeliveryDays, pauseSavedMessage, resumeAction, validatePause } from "@/lib/pauses";

const today = "2026-12-13";
const existing = [{ start_date: "2026-12-20", end_date: "2026-12-22" }];

describe("pause rules", () => {
  it("rejects a start date of today", () => {
    expect(validatePause("2026-12-13", "2026-12-15", today, [])).toMatch(/tomorrow/);
  });

  it("allows a start date of tomorrow", () => {
    expect(validatePause("2026-12-14", "2026-12-14", today, [])).toBeNull();
  });

  it("rejects an end date before the start date", () => {
    expect(validatePause("2026-12-16", "2026-12-15", today, [])).toMatch(/end date/);
  });

  it("rejects a range overlapping an existing pause", () => {
    expect(validatePause("2026-12-18", "2026-12-20", today, existing)).toMatch(/overlap/);
    expect(validatePause("2026-12-22", "2026-12-25", today, existing)).toMatch(/overlap/);
  });

  it("allows a range next to an existing pause", () => {
    expect(validatePause("2026-12-23", "2026-12-25", today, existing)).toBeNull();
  });

  it("says how many days are paused and what is not charged", () => {
    expect(pauseSavedMessage("2026-12-05", "2026-12-09", 1, 56)).toBe(
      "Paused 5-9 Dec (5 days). You will not be charged about Rs 280.",
    );
  });
});

describe("resume rules", () => {
  it("deletes a pause that has not started", () => {
    expect(resumeAction({ start_date: "2026-12-14", end_date: "2026-12-16" }, today)).toBe(
      "delete",
    );
  });

  it("ends an active pause today so deliveries resume tomorrow", () => {
    expect(resumeAction({ start_date: "2026-12-10", end_date: "2026-12-16" }, today)).toBe(
      "end-today",
    );
  });
});

describe("this month's delivery list", () => {
  it("shows delivered, missed and paused days up to today, newest first", () => {
    const days = buildDeliveryDays(
      [
        { delivery_date: "2026-12-01", status: "delivered" },
        { delivery_date: "2026-12-02", status: "missed" },
      ],
      [{ start_date: "2026-12-12", end_date: "2026-12-15" }],
      "2026-12-01",
      today,
    );
    expect(days).toEqual([
      { date: "2026-12-13", status: "Paused" },
      { date: "2026-12-12", status: "Paused" },
      { date: "2026-12-02", status: "Missed" },
      { date: "2026-12-01", status: "Delivered" },
    ]);
  });
});
