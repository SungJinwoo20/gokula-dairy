import { describe, expect, it } from "vitest";

import { PRICE_PER_LITRE, billFor, formatDay, formatRupees } from "@/lib/format";

describe("dairy formatting rules", () => {
  it("charges Rs 56 per litre", () => {
    expect(PRICE_PER_LITRE).toBe(56);
    expect(billFor(31)).toBe(1736);
  });

  it("formats rupees like Rs 1,736 with Indian grouping", () => {
    expect(formatRupees(1736)).toBe("Rs 1,736");
    expect(formatRupees(123456)).toBe("Rs 1,23,456");
  });

  it("formats dates like 5 Dec", () => {
    expect(formatDay("2026-12-05")).toBe("5 Dec");
  });

  it("uses Asia/Kolkata for dates", () => {
    expect(formatDay(new Date("2026-12-04T19:00:00Z"))).toBe("5 Dec");
  });
});
