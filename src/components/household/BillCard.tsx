import { formatDays, formatLitres, formatRupees } from "@/lib/format";

interface BillCardProps {
  deliveredDays: number;
  litres: number;
  amount: number;
  pausedDays: number;
}

export function BillCard({ deliveredDays, litres, amount, pausedDays }: BillCardProps) {
  return (
    <section className="rounded-3xl bg-primary p-5 text-primary-foreground shadow-card">
      <h2 className="text-base font-medium opacity-90">Bill so far this month</h2>
      <p className="mt-1 font-display text-5xl font-bold">{formatRupees(amount)}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-base">
        <div className="rounded-2xl bg-primary-foreground/15 p-3">
          <dt className="text-sm opacity-90">Delivered days</dt>
          <dd className="text-xl font-semibold">{formatDays(deliveredDays)}</dd>
        </div>
        <div className="rounded-2xl bg-primary-foreground/15 p-3">
          <dt className="text-sm opacity-90">Milk</dt>
          <dd className="text-xl font-semibold">{formatLitres(litres)}</dd>
        </div>
        <div className="col-span-2 flex items-center justify-between rounded-2xl bg-primary-foreground/15 p-3">
          <dt className="text-sm opacity-90">Paused days (not charged)</dt>
          <dd className="text-xl font-semibold">{formatDays(pausedDays)}</dd>
        </div>
      </dl>
    </section>
  );
}
