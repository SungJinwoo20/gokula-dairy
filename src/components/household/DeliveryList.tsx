import { formatDay } from "@/lib/format";
import type { DayStatus, DeliveryDay } from "@/lib/pauses";
import { cn } from "@/lib/utils";

const statusStyle: Record<DayStatus, string> = {
  Delivered: "bg-primary-soft text-primary",
  Missed: "bg-destructive/10 text-destructive",
  Paused: "bg-muted text-muted-foreground",
};

export function DeliveryList({ days }: { days: DeliveryDay[] }) {
  return (
    <section>
      <h2 className="font-display text-xl font-semibold text-foreground">
        This month's deliveries
      </h2>
      {days.length === 0 ? (
        <p className="mt-3 text-base text-muted-foreground">No deliveries yet this month.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border rounded-3xl border border-border bg-card">
          {days.map((day) => (
            <li key={day.date} className="flex min-h-14 items-center justify-between px-5 py-3">
              <span className="text-lg font-medium text-foreground">{formatDay(day.date)}</span>
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-sm font-semibold",
                  statusStyle[day.status],
                )}
              >
                {day.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
