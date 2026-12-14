import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { nextMonthStart } from "@/lib/format";
import type { BillRow } from "@/lib/owner";

const LOAD_ERROR = "We could not load the bills. Please check your connection and try again.";

export const ownerBillsQuery = (yearMonth: string) =>
  queryOptions({
    queryKey: ["owner", "bills", yearMonth],
    queryFn: async (): Promise<BillRow[]> => {
      const { data, error } = await supabase
        .from("monthly_bills")
        .select("household_id, name, litres_per_day, delivered_days, paused_days, litres, amount")
        .eq("month", `${yearMonth}-01`)
        .order("name");
      if (error) throw new Error(LOAD_ERROR);
      return data.flatMap((row) =>
        row.household_id
          ? [
              {
                household_id: row.household_id,
                name: row.name ?? "",
                litres_per_day: row.litres_per_day ?? 0,
                delivered_days: row.delivered_days ?? 0,
                paused_days: row.paused_days ?? 0,
                litres: row.litres ?? 0,
                amount: row.amount ?? 0,
              },
            ]
          : [],
      );
    },
  });

export const pausedTodayQuery = (today: string) =>
  queryOptions({
    queryKey: ["owner", "paused-today", today],
    queryFn: async (): Promise<number> => {
      const { data, error } = await supabase
        .from("pauses")
        .select("household_id")
        .lte("start_date", today)
        .gte("end_date", today);
      if (error) throw new Error(LOAD_ERROR);
      return new Set(data.map((row) => row.household_id)).size;
    },
  });

export const statementQuery = (householdId: string, yearMonth: string) => {
  const firstDay = `${yearMonth}-01`;
  const afterLastDay = nextMonthStart(firstDay);
  return queryOptions({
    queryKey: ["owner", "statement", householdId, yearMonth],
    queryFn: async () => {
      const [household, deliveries, pauses] = await Promise.all([
        supabase
          .from("households")
          .select("name, area, litres_per_day, rate_per_litre")
          .eq("id", householdId)
          .maybeSingle(),
        supabase
          .from("deliveries")
          .select("delivery_date, status, litres")
          .eq("household_id", householdId)
          .gte("delivery_date", firstDay)
          .lt("delivery_date", afterLastDay),
        supabase
          .from("pauses")
          .select("start_date, end_date")
          .eq("household_id", householdId)
          .lt("start_date", afterLastDay)
          .gte("end_date", firstDay),
      ]);
      if (household.error || deliveries.error || pauses.error) throw new Error(LOAD_ERROR);
      return { household: household.data, deliveries: deliveries.data, pauses: pauses.data };
    },
  });
};
