import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { buildRound, type RoundHousehold } from "@/lib/staff-round";

export const staffKey = (today: string) => ["staff", today];

export const staffRoundQuery = (today: string) =>
  queryOptions({
    queryKey: staffKey(today),
    queryFn: async () => {
      const [households, deliveries, pauses] = await Promise.all([
        supabase.from("households").select("id, name, area, litres_per_day").order("name"),
        supabase.from("deliveries").select("household_id, status").eq("delivery_date", today),
        supabase
          .from("pauses")
          .select("household_id, start_date, end_date")
          .lte("start_date", today)
          .gte("end_date", today),
      ]);
      const failure = households.error ?? deliveries.error ?? pauses.error;
      if (failure) throw new Error(failure.message);
      return buildRound(households.data ?? [], deliveries.data ?? [], pauses.data ?? [], today);
    },
  });

export type RoundChange = "delivered" | "missed" | "undo";

/** Saves today's result for one household, or removes it on undo. Throws the database's message. */
export async function saveRoundChange(
  household: RoundHousehold,
  today: string,
  change: RoundChange,
): Promise<void> {
  const { error } =
    change === "undo"
      ? await supabase
          .from("deliveries")
          .delete()
          .eq("household_id", household.id)
          .eq("delivery_date", today)
      : await supabase.from("deliveries").upsert(
          {
            household_id: household.id,
            delivery_date: today,
            litres: household.litres_per_day,
            status: change,
          },
          { onConflict: "household_id,delivery_date" },
        );
  if (error) throw new Error(error.message);
}
