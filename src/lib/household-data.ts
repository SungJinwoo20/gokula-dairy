import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { monthStart, nextMonthStart } from "@/lib/format";

const LOAD_ERROR = "We could not load the details. Please check your connection and try again.";

export interface Household {
  id: string;
  name: string;
  litres_per_day: number;
  rate_per_litre: number;
}

export interface Pause {
  id: string;
  start_date: string;
  end_date: string;
}

export const householdsQuery = () =>
  queryOptions({
    queryKey: ["households"],
    queryFn: async (): Promise<Household[]> => {
      const { data, error } = await supabase
        .from("households")
        .select("id, name, litres_per_day, rate_per_litre")
        .order("name");
      if (error) throw new Error(LOAD_ERROR);
      return data;
    },
  });

export async function fetchPauses(householdId: string, fromDate: string): Promise<Pause[]> {
  const { data, error } = await supabase
    .from("pauses")
    .select("id, start_date, end_date")
    .eq("household_id", householdId)
    .gte("end_date", fromDate)
    .order("start_date");
  if (error) throw new Error(LOAD_ERROR);
  return data;
}

export const householdKey = (householdId: string) => ["household", householdId];

/** Everything the household screen shows for the month that contains `today`. */
export const householdMonthQuery = (householdId: string, today: string) => {
  const month = monthStart(today);
  return queryOptions({
    queryKey: [...householdKey(householdId), month],
    queryFn: async () => {
      const [bill, paused, deliveries, pauses] = await Promise.all([
        supabase
          .from("monthly_bills")
          .select("delivered_days, litres, amount")
          .eq("household_id", householdId)
          .eq("month", month)
          .maybeSingle(),
        supabase
          .from("paused_days_by_month")
          .select("paused_days")
          .eq("household_id", householdId)
          .eq("month", month)
          .maybeSingle(),
        supabase
          .from("deliveries")
          .select("delivery_date, status")
          .eq("household_id", householdId)
          .gte("delivery_date", month)
          .lt("delivery_date", nextMonthStart(month))
          .order("delivery_date", { ascending: false }),
        fetchPauses(householdId, month),
      ]);
      if (bill.error || paused.error || deliveries.error) throw new Error(LOAD_ERROR);
      return {
        deliveredDays: bill.data?.delivered_days ?? 0,
        litres: bill.data?.litres ?? 0,
        amount: bill.data?.amount ?? 0,
        pausedDays: paused.data?.paused_days ?? 0,
        deliveries: deliveries.data,
        pauses,
      };
    },
  });
};
