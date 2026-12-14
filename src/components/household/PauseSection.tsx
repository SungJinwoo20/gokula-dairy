import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { DateField } from "@/components/household/DateField";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { formatDayRange, formatDays, daysInclusive } from "@/lib/format";
import { fetchPauses, householdKey, type Household, type Pause } from "@/lib/household-data";
import { pauseSavedMessage, resumeAction, validatePause } from "@/lib/pauses";

const SAVE_ERROR = "We could not save that. Please check your connection and try again.";

interface PauseSectionProps {
  household: Household;
  today: string;
  pauses: Pause[];
}

export function PauseSection({ household, today, pauses }: PauseSectionProps) {
  const queryClient = useQueryClient();
  const [start, setStart] = useState<string | undefined>();
  const [end, setEnd] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: householdKey(household.id) });

  const pause = useMutation({
    mutationFn: async () => {
      // Check against the latest saved pauses, not only what is on screen.
      const latest = await fetchPauses(household.id, today);
      const problem = validatePause(start, end, today, latest);
      if (problem || !start || !end) throw new Error(problem ?? SAVE_ERROR);
      const { error: insertError } = await supabase
        .from("pauses")
        .insert({ household_id: household.id, start_date: start, end_date: end });
      if (insertError) throw new Error(SAVE_ERROR);
      return pauseSavedMessage(start, end, household.litres_per_day, household.rate_per_litre);
    },
    onMutate: () => {
      setError(null);
      setSaved(null);
    },
    onSuccess: (message) => {
      setSaved(message);
      setStart(undefined);
      setEnd(undefined);
      return refresh();
    },
    onError: (failure) => setError(failure.message),
  });

  const resume = useMutation({
    mutationFn: async (target: Pause) => {
      const action = resumeAction(target, today);
      if (action === "none") return;
      const request =
        action === "delete"
          ? supabase.from("pauses").delete().eq("id", target.id)
          : supabase.from("pauses").update({ end_date: today }).eq("id", target.id);
      const { error: resumeError } = await request;
      if (resumeError) throw new Error(SAVE_ERROR);
    },
    onMutate: () => {
      setError(null);
      setSaved(null);
    },
    onSuccess: refresh,
    onError: (failure) => setError(failure.message),
  });

  const current = pauses.filter((p) => p.end_date >= today);

  return (
    <section>
      <h2 className="font-display text-xl font-semibold text-foreground">Pause deliveries</h2>
      <p className="mt-1 text-base text-muted-foreground">
        Going away? Paused days are not charged.
      </p>

      <form
        className="mt-3 rounded-3xl border border-border bg-card p-5"
        onSubmit={(event) => {
          event.preventDefault();
          const problem = validatePause(start, end, today, pauses);
          if (problem) {
            setSaved(null);
            setError(problem);
            return;
          }
          pause.mutate();
        }}
      >
        <div className="flex gap-3">
          <DateField label="Start date" value={start} onChange={setStart} />
          <DateField label="End date" value={end} onChange={setEnd} />
        </div>
        <Button
          type="submit"
          disabled={pause.isPending}
          className="mt-4 h-14 w-full rounded-2xl text-lg font-semibold"
        >
          {pause.isPending ? "Saving…" : "Pause deliveries"}
        </Button>
        {error ? (
          <p
            role="alert"
            className="mt-4 rounded-2xl bg-destructive/10 p-4 text-base text-destructive"
          >
            {error}
          </p>
        ) : null}
        {saved ? (
          <p
            role="status"
            className="mt-4 rounded-2xl bg-primary-soft p-4 text-base font-medium text-primary"
          >
            {saved}
          </p>
        ) : null}
      </form>

      <h3 className="mt-6 text-lg font-semibold text-foreground">Upcoming and active pauses</h3>
      {current.length === 0 ? (
        <p className="mt-2 text-base text-muted-foreground">No pauses planned.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {current.map((item) => {
            const action = resumeAction(item, today);
            const active = item.start_date <= today;
            return (
              <li
                key={item.id}
                className="flex min-h-20 items-center justify-between gap-3 rounded-3xl border border-border bg-card p-4"
              >
                <div>
                  <p className="text-lg font-semibold text-foreground">
                    {formatDayRange(item.start_date, item.end_date)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {action === "none"
                      ? "Ends today · deliveries resume tomorrow"
                      : `${active ? "Active now" : "Upcoming"} · ${formatDays(daysInclusive(item.start_date, item.end_date))}`}
                  </p>
                </div>
                {action === "none" ? null : (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={resume.isPending}
                    onClick={() => resume.mutate(item)}
                    className="h-12 rounded-2xl px-5 text-base font-semibold"
                  >
                    Resume
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
