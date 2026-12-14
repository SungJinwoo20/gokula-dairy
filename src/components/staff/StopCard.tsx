import { Check, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatLitres } from "@/lib/format";
import type { RoundChange } from "@/lib/staff-data";
import type { RoundStop } from "@/lib/staff-round";
import { cn } from "@/lib/utils";

interface StopCardProps {
  stop: RoundStop;
  busy: boolean;
  onChange: (change: RoundChange) => void;
}

const badgeStyle = {
  delivered: "bg-primary-soft text-primary",
  missed: "bg-destructive/10 text-destructive",
  paused: "bg-muted text-muted-foreground",
} as const;
const badgeLabel = { delivered: "Delivered", missed: "Missed", paused: "Paused" } as const;

export function StopCard({ stop, busy, onChange }: StopCardProps) {
  const paused = stop.state === "paused";
  const done = stop.state === "delivered" || stop.state === "missed";

  return (
    <li
      className={cn(
        "rounded-3xl border border-border bg-card p-5 shadow-card",
        paused && "bg-muted/60 shadow-none",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-2xl font-semibold text-foreground">{stop.name}</h3>
          <p className="mt-1 text-base text-muted-foreground">
            {stop.area ? `${stop.area} · ` : ""}
            {formatLitres(stop.litres_per_day)}
          </p>
        </div>
        {stop.state === "pending" ? null : (
          <span
            className={cn("rounded-full px-3 py-1 text-sm font-semibold", badgeStyle[stop.state])}
          >
            {badgeLabel[stop.state]}
          </span>
        )}
      </div>

      {done ? (
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => onChange("undo")}
          className="mt-4 h-12 w-full rounded-2xl text-base font-semibold"
        >
          <Undo2 className="size-5" />
          Undo
        </Button>
      ) : (
        <div className="mt-4 flex gap-3">
          <Button
            disabled={paused || busy}
            onClick={() => onChange("delivered")}
            className="h-16 flex-1 rounded-2xl text-xl font-semibold"
          >
            <Check className="size-6" />
            Delivered
          </Button>
          <Button
            variant="outline"
            disabled={paused || busy}
            onClick={() => onChange("missed")}
            className="h-16 rounded-2xl px-4 text-sm font-medium text-muted-foreground"
          >
            Missed
          </Button>
        </div>
      )}
    </li>
  );
}
