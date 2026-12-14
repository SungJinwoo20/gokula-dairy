import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { BillCard } from "@/components/household/BillCard";
import { DeliveryList } from "@/components/household/DeliveryList";
import { PauseSection } from "@/components/household/PauseSection";
import { PageShell } from "@/components/PageShell";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToday } from "@/hooks/use-today";
import { formatLitres, formatRupees, monthStart } from "@/lib/format";
import { householdMonthQuery, householdsQuery, type Household } from "@/lib/household-data";
import { buildDeliveryDays } from "@/lib/pauses";

const description = "See your milk deliveries, pause days and monthly bill.";

export const Route = createFileRoute("/household")({
  validateSearch: z.object({ h: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Household | Gokula Fresh Dairy" },
      { name: "description", content: description },
      { property: "og:title", content: "Household | Gokula Fresh Dairy" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HouseholdPage,
});

function HouseholdPage() {
  const { h } = Route.useSearch();
  const navigate = Route.useNavigate();
  const today = useToday();
  const households = useQuery(householdsQuery());
  const selected = households.data?.find((item) => item.id === h);

  return (
    <PageShell title="Household">
      <div className="flex flex-col gap-6">
        <div>
          <span className="mb-1 block text-sm font-medium text-muted-foreground">
            Your household
          </span>
          <Select
            value={selected?.id ?? ""}
            onValueChange={(id) => void navigate({ search: { h: id }, replace: true })}
          >
            <SelectTrigger aria-label="Your household" className="h-14 rounded-2xl bg-card text-lg">
              <SelectValue
                placeholder={households.isPending ? "Loading…" : "Choose your household"}
              />
            </SelectTrigger>
            <SelectContent>
              {households.data?.map((item) => (
                <SelectItem key={item.id} value={item.id} className="py-3 text-lg">
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {households.error ? (
            <p role="alert" className="mt-2 text-base text-destructive">
              {households.error.message}
            </p>
          ) : null}
        </div>

        {selected && today ? <HouseholdDetails household={selected} today={today} /> : null}
      </div>
    </PageShell>
  );
}

function HouseholdDetails({ household, today }: { household: Household; today: string }) {
  const month = useQuery(householdMonthQuery(household.id, today));

  return (
    <>
      <section className="rounded-3xl border border-border bg-card p-5">
        <h2 className="font-display text-2xl font-semibold text-foreground">{household.name}</h2>
        <p className="mt-1 text-lg text-muted-foreground">
          {formatLitres(household.litres_per_day)} per day ·{" "}
          {formatRupees(household.rate_per_litre)} per litre
        </p>
      </section>

      {month.error ? (
        <p role="alert" className="text-base text-destructive">
          {month.error.message}
        </p>
      ) : null}
      {month.isPending ? <p className="text-base text-muted-foreground">Loading…</p> : null}

      {month.data ? (
        <>
          <BillCard
            deliveredDays={month.data.deliveredDays}
            litres={month.data.litres}
            amount={month.data.amount}
            pausedDays={month.data.pausedDays}
          />
          <PauseSection household={household} today={today} pauses={month.data.pauses} />
          <DeliveryList
            days={buildDeliveryDays(
              month.data.deliveries,
              month.data.pauses,
              monthStart(today),
              today,
            )}
          />
        </>
      ) : null}
    </>
  );
}
