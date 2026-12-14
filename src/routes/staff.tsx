import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PageShell } from "@/components/PageShell";
import { StopCard } from "@/components/staff/StopCard";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToday } from "@/hooks/use-today";
import { formatWeekdayDay } from "@/lib/format";
import { saveRoundChange, staffKey, staffRoundQuery, type RoundChange } from "@/lib/staff-data";
import {
  roundProgress,
  searchStops,
  tabOf,
  type RoundStop,
  type RoundTab,
} from "@/lib/staff-round";

const description = "Today's morning delivery round for Gokula Fresh Dairy staff.";

export const Route = createFileRoute("/staff")({
  head: () => ({
    meta: [
      { title: "Delivery Staff | Gokula Fresh Dairy" },
      { name: "description", content: description },
      { property: "og:title", content: "Delivery Staff | Gokula Fresh Dairy" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StaffPage,
});

const tabs: { value: RoundTab; label: string; empty: string }[] = [
  { value: "pending", label: "Pending", empty: "Nothing pending. Round complete!" },
  { value: "done", label: "Done", empty: "No households done yet." },
  { value: "paused", label: "Paused", empty: "No households are paused today." },
];

function StaffPage() {
  const today = useToday();
  return <PageShell title="Delivery Staff">{today ? <Round today={today} /> : null}</PageShell>;
}

function Round({ today }: { today: string }) {
  const queryClient = useQueryClient();
  const round = useQuery(staffRoundQuery(today));
  const [tab, setTab] = useState<RoundTab>("pending");
  const [search, setSearch] = useState("");

  const change = useMutation({
    mutationFn: ({ stop, kind }: { stop: RoundStop; kind: RoundChange }) =>
      saveRoundChange(stop, today, kind),
    onError: (failure) => toast.error(failure.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: staffKey(today) }),
  });

  const stops = round.data ?? [];
  const { done, total } = roundProgress(stops);
  const found = searchStops(stops, search);
  const visible = found.filter((stop) => tabOf(stop.state) === tab);
  const current = tabs.find((item) => item.value === tab);

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-3xl bg-primary p-5 text-primary-foreground shadow-card">
        <p className="text-base opacity-90">Today</p>
        <p className="font-display text-3xl font-bold">{formatWeekdayDay(today)}</p>
        <Progress
          value={total === 0 ? 0 : (done / total) * 100}
          aria-label="Round progress"
          className="mt-4 h-3 bg-primary-foreground/25 [&>div]:bg-primary-foreground"
        />
        <p className="mt-2 text-lg font-semibold">
          {done} of {total} done
        </p>
      </section>

      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search household"
          aria-label="Search household"
          className="h-14 rounded-2xl bg-card pl-12 text-lg md:text-lg"
        />
      </div>

      <Tabs
        value={tab}
        onValueChange={(value) => {
          const next = tabs.find((item) => item.value === value);
          if (next) setTab(next.value);
        }}
      >
        <TabsList className="grid h-14 w-full grid-cols-3 rounded-2xl p-1">
          {tabs.map((item) => (
            <TabsTrigger
              key={item.value}
              value={item.value}
              className="h-full rounded-xl text-base"
            >
              {item.label} ({found.filter((stop) => tabOf(stop.state) === item.value).length})
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {round.error ? (
        <p role="alert" className="text-base text-destructive">
          {round.error.message}
        </p>
      ) : null}
      {round.isPending ? <p className="text-base text-muted-foreground">Loading…</p> : null}

      {round.data && visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card p-6 text-base text-muted-foreground">
          {search.trim() ? "No household matches your search here." : current?.empty}
        </p>
      ) : null}

      <ul className="flex flex-col gap-4">
        {visible.map((stop) => (
          <StopCard
            key={stop.id}
            stop={stop}
            busy={change.isPending && change.variables.stop.id === stop.id}
            onChange={(kind) => change.mutate({ stop, kind })}
          />
        ))}
      </ul>
    </div>
  );
}
