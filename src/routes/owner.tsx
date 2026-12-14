import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronRight, Download } from "lucide-react";
import { z } from "zod";

import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToday } from "@/hooks/use-today";
import { deliverFile } from "@/lib/download";
import { formatLitres, formatMonth, formatRupees } from "@/lib/format";
import { billTotals, buildBillsCsv, monthOptions, resolveMonth, type BillRow } from "@/lib/owner";
import { ownerBillsQuery, pausedTodayQuery } from "@/lib/owner-data";

const description = "Monthly bills, litres delivered and paused households for the dairy owner.";

export const Route = createFileRoute("/owner")({
  validateSearch: z.object({ m: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Owner | Gokula Fresh Dairy" },
      { name: "description", content: description },
      { property: "og:title", content: "Owner | Gokula Fresh Dairy" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OwnerPage,
});

function OwnerPage() {
  const month = resolveMonth(Route.useSearch().m);
  const navigate = Route.useNavigate();
  const today = useToday();
  const bills = useQuery(ownerBillsQuery(month));
  const rows = bills.data ?? [];
  const totals = billTotals(rows);
  const months = today ? monthOptions(today) : [month];

  return (
    <PageShell title="Owner" wide>
      <div className="flex flex-col gap-5">
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <span className="mb-1 block text-sm font-medium text-muted-foreground">Month</span>
            <Select
              value={month}
              onValueChange={(value) => void navigate({ search: { m: value }, replace: true })}
            >
              <SelectTrigger aria-label="Month" className="h-14 rounded-2xl bg-card text-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(months.includes(month) ? months : [month, ...months]).map((item) => (
                  <SelectItem key={item} value={item} className="py-3 text-lg">
                    {formatMonth(item)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            disabled={rows.length === 0}
            onClick={() =>
              void deliverFile(
                new Blob([buildBillsCsv(rows)], { type: "text/csv;charset=utf-8" }),
                `gokula-bills-${month}.csv`,
              )
            }
            className="h-14 rounded-2xl px-5 text-base font-semibold"
          >
            <Download className="size-5" />
            Download CSV
          </Button>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <SummaryCard label="Total billed" value={formatRupees(totals.amount)} highlight />
          <SummaryCard label="Total litres" value={formatLitres(totals.litres)} />
          {today ? (
            <PausedTodayCard today={today} />
          ) : (
            <SummaryCard label="Paused today" value="…" />
          )}
        </dl>

        {bills.error ? (
          <p role="alert" className="text-base text-destructive">
            {bills.error.message}
          </p>
        ) : null}
        {bills.isPending ? <p className="text-base text-muted-foreground">Loading…</p> : null}
        {bills.data && rows.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card p-6 text-base text-muted-foreground">
            No deliveries recorded for {formatMonth(month)}.
          </p>
        ) : null}
        {rows.length > 0 ? <BillsTable rows={rows} month={month} /> : null}
      </div>
    </PageShell>
  );
}

function SummaryCard({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? "col-span-2 rounded-3xl bg-primary p-5 text-primary-foreground shadow-card sm:col-span-1"
          : "rounded-3xl border border-border bg-card p-5"
      }
    >
      <dt className={highlight ? "text-sm opacity-90" : "text-sm text-muted-foreground"}>
        {label}
      </dt>
      <dd className="mt-1 font-display text-3xl font-bold">{value}</dd>
    </div>
  );
}

function PausedTodayCard({ today }: { today: string }) {
  const paused = useQuery(pausedTodayQuery(today));
  return (
    <SummaryCard
      label="Households paused today"
      value={paused.data === undefined ? "…" : String(paused.data)}
    />
  );
}

const cell = "px-1 py-3 text-right tabular-nums sm:px-3";

function BillsTable({ rows, month }: { rows: BillRow[]; month: string }) {
  const totals = billTotals(rows);
  return (
    <div className="overflow-x-auto rounded-3xl border border-border bg-card">
      <table className="w-full text-sm sm:text-base">
        <thead>
          <tr className="border-b border-border align-bottom text-xs text-muted-foreground sm:text-sm">
            <th className="px-3 py-3 text-left font-medium sm:px-4">Household</th>
            <th className={`${cell} font-medium`}>
              Litres/
              <wbr />
              day
            </th>
            <th className={`${cell} font-medium`}>Delivered days</th>
            <th className={`${cell} font-medium`}>Paused days</th>
            <th className={`${cell} font-medium`}>Litres</th>
            <th className={`${cell} pr-2.5 font-medium sm:pr-4`}>Bill (Rs)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.household_id} className="border-b border-border">
              <td className="p-0">
                <Link
                  to="/owner/$householdId"
                  params={{ householdId: row.household_id }}
                  search={{ m: month }}
                  className="flex min-h-14 items-center gap-0.5 px-3 text-base font-semibold text-primary underline-offset-4 hover:underline sm:px-4 sm:text-lg"
                >
                  {row.name}
                  <ChevronRight className="hidden size-5 sm:block" />
                </Link>
              </td>
              <td className={cell}>{row.litres_per_day}</td>
              <td className={cell}>{row.delivered_days}</td>
              <td className={cell}>{row.paused_days}</td>
              <td className={cell}>{row.litres}</td>
              <td className={`${cell} pr-2.5 font-semibold whitespace-nowrap sm:pr-4`}>
                {formatRupees(row.amount)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-secondary text-sm font-bold sm:text-lg text-secondary-foreground">
            <td className="px-3 py-4 sm:px-4">Total</td>
            <td className={cell} />
            <td className={cell}>{totals.delivered_days}</td>
            <td className={cell}>{totals.paused_days}</td>
            <td className={cell}>{totals.litres}</td>
            <td className={`${cell} pr-2.5 whitespace-nowrap sm:pr-4`}>
              {formatRupees(totals.amount)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
