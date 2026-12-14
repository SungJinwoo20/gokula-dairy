import type { PauseRange } from "@/lib/pauses";

export type StopState = "pending" | "delivered" | "missed" | "paused";
export type RoundTab = "pending" | "done" | "paused";

export interface RoundHousehold {
  id: string;
  name: string;
  area: string | null;
  litres_per_day: number;
}

export interface RoundStop extends RoundHousehold {
  state: StopState;
}

export function isPausedOn(day: string, pauses: PauseRange[]): boolean {
  return pauses.some((p) => p.start_date <= day && day <= p.end_date);
}

/** One stop per household for today. A pause wins over any saved delivery. */
export function buildRound(
  households: RoundHousehold[],
  todaysDeliveries: { household_id: string; status: string }[],
  pauses: (PauseRange & { household_id: string })[],
  today: string,
): RoundStop[] {
  const statusByHousehold = new Map(todaysDeliveries.map((d) => [d.household_id, d.status]));
  return households.map((household) => {
    const own = pauses.filter((p) => p.household_id === household.id);
    const status = statusByHousehold.get(household.id);
    let state: StopState = "pending";
    if (isPausedOn(today, own)) state = "paused";
    else if (status === "delivered") state = "delivered";
    else if (status === "missed") state = "missed";
    return { ...household, state };
  });
}

export function tabOf(state: StopState): RoundTab {
  if (state === "paused") return "paused";
  return state === "pending" ? "pending" : "done";
}

/** "x of y done": paused households are not part of today's round. */
export function roundProgress(stops: RoundStop[]): { done: number; total: number } {
  const active = stops.filter((s) => s.state !== "paused");
  return { done: active.filter((s) => s.state !== "pending").length, total: active.length };
}

export function searchStops(stops: RoundStop[], text: string): RoundStop[] {
  const needle = text.trim().toLowerCase();
  if (!needle) return stops;
  return stops.filter((s) => `${s.name} ${s.area ?? ""}`.toLowerCase().includes(needle));
}
