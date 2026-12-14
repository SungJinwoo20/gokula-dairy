import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Printer } from "lucide-react";
import { z } from "zod";

import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { useToday } from "@/hooks/use-today";
import { formatDay, formatLitres, formatLongMonth, formatRupees } from "@/lib/format";
import { buildStatement, resolveMonth } from "@/lib/owner";
import { statementQuery } from "@/lib/owner-data";

export const Route = createFileRoute("/owner_/$householdId")({
  validateSearch: z.object({ m: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Household statement | Gokula Fresh Dairy" },
      { name: "description", content: "Day-by-day milk statement and bill for one household." },
      { property: "og:title", content: "Household statement | Gokula Fresh Dairy" },
      {
        property: "og:description",
        content: "Day-by-day milk statement and bill for one household.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StatementPage,
});

function StatementPage() {
  const { householdId } = Route.useParams();
  const month = resolveMonth(Route.useSearch().m);
  const today = useToday();
  const statement = useQuery(statementQuery(householdId, month));
  const household = statement.data?.household;

  return (
    <PageShell title="Statement" back="owner">
      {statement.error ? (
        <p role="alert" className="text-base text-destructive">
          {statement.error.message}
        </p>
      ) : null}
      {statement.isPending ? <p className="text-base text-muted-foreground">Loading…</p> : null}
      {statement.data && !household ? (
        <p className="text-base text-muted-foreground">This household could not be found.</p>
      ) : null}

      {statement.data && household && today ? (
        <StatementBody
          name={household.name}
          area={household.area}
          litresPerDay={household.litres_per_day}
          rate={household.rate_per_litre}
          month={month}
          rows={buildStatement(
            statement.data.deliveries,
            statement.data.pauses,
            month,
            today,
            household.rate_per_litre,
          )}
        />
      ) : null}
    </PageShell>
  );
}

interface StatementBodyProps {
  name: string;
  area: string | null;
  litresPerDay: number;
  rate: number;
  month: string;
  rows: ReturnType<typeof buildStatement>;
}

const cell = "px-3 py-3 text-right tabular-nums";

function StatementBody({ name, area, litresPerDay, rate, month, rows }: StatementBodyProps) {
  const litres = rows.reduce((sum, row) => sum + row.litres, 0);
  const amount = rows.reduce((sum, row) => sum + row.amount, 0);

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-3xl border border-border bg-card p-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          Gokula Fresh Dairy
        </p>
        <h2 className="mt-1 font-display text-2xl font-semibold text-foreground">{name}</h2>
        <p className="mt-1 text-base text-muted-foreground">
          {area ? `${area} · ` : ""}
          {formatLitres(litresPerDay)} per day · {formatRupees(rate)} per litre
        </p>
        <p className="mt-3 text-lg font-medium text-foreground">
          Bill for {formatLongMonth(month)}
        </p>
        <p className="font-display text-4xl font-bold text-primary">{formatRupees(amount)}</p>
      </section>

      <Button
        onClick={() => window.print()}
        className="h-14 rounded-2xl text-lg font-semibold print:hidden"
      >
        <Printer className="size-5" />
        Print bill
      </Button>
      <p className="-mt-2 text-sm text-muted-foreground print:hidden">
        Choose "Save as PDF" in the print window to send the bill on WhatsApp.
      </p>

      {rows.length === 0 ? (
        <p className="text-base text-muted-foreground">No deliveries recorded for this month.</p>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border bg-card">
          <table className="w-full text-base">
            <thead>
              <tr className="border-b border-border text-sm text-muted-foreground">
                <th className="px-4 py-3 text-left font-medium">Date</th>
                <th className="px-3 py-3 text-left font-medium">Status</th>
                <th className={`${cell} font-medium`}>Litres</th>
                <th className={`${cell} pr-4 font-medium`}>Rs</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.date} className="border-b border-border">
                  <td className="px-4 py-3 font-medium">{formatDay(row.date)}</td>
                  <td
                    className={
                      row.status === "Delivered"
                        ? "px-3 py-3 text-foreground"
                        : "px-3 py-3 text-muted-foreground"
                    }
                  >
                    {row.status}
                  </td>
                  <td className={cell}>{row.status === "Delivered" ? row.litres : "–"}</td>
                  <td className={`${cell} pr-4`}>
                    {row.status === "Delivered" ? formatRupees(row.amount) : "–"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-secondary text-lg font-bold text-secondary-foreground">
                <td className="px-4 py-4" colSpan={2}>
                  Total
                </td>
                <td className={cell}>{litres}</td>
                <td className={`${cell} pr-4`}>{formatRupees(amount)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
