import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight, Home, Milk, Store, Truck } from "lucide-react";

import { PRICE_PER_LITRE, formatRupees } from "@/lib/format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gokula Fresh Dairy | Morning milk in Vijayanagar, Mysuru" },
      {
        name: "description",
        content:
          "Family dairy delivering fresh milk every morning to homes in Vijayanagar, Mysuru on monthly subscription.",
      },
      { property: "og:title", content: "Gokula Fresh Dairy" },
      {
        property: "og:description",
        content: "Fresh milk at your door every morning in Vijayanagar, Mysuru.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const cards = [
  { to: "/household", label: "Household", hint: "My milk, pauses and bill", icon: Home },
  { to: "/staff", label: "Delivery Staff", hint: "Today's morning round", icon: Truck },
  { to: "/owner", label: "Owner", hint: "Households and billing", icon: Store },
] as const;

function Index() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-10 pt-10">
      <header>
        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Milk className="size-7" />
        </div>
        <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-foreground">
          Gokula Fresh Dairy
        </h1>
        <p className="mt-2 text-base text-muted-foreground">
          Morning milk in Vijayanagar, Mysuru · {formatRupees(PRICE_PER_LITRE)} per litre
        </p>
      </header>

      <nav aria-label="Choose who you are" className="mt-8 flex flex-col gap-4">
        {cards.map(({ to, label, hint, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex min-h-28 items-center gap-4 rounded-3xl border border-border bg-card p-5 shadow-card transition-transform active:scale-[0.98]"
          >
            <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Icon className="size-8" />
            </span>
            <span className="flex-1">
              <span className="block text-2xl font-semibold text-foreground">{label}</span>
              <span className="mt-1 block text-base text-muted-foreground">{hint}</span>
            </span>
            <ChevronRight className="size-6 text-muted-foreground" />
          </Link>
        ))}
      </nav>
    </div>
  );
}
