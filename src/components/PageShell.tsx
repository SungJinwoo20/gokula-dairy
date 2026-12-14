import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PageShellProps {
  title: string;
  children?: ReactNode;
  /** Where the back arrow goes. */
  back?: "home" | "owner";
  wide?: boolean;
}

export function PageShell({ title, children, back = "home", wide = false }: PageShellProps) {
  return (
    <div className={cn("mx-auto min-h-screen w-full px-5 pb-10", wide ? "max-w-3xl" : "max-w-md")}>
      <header className="flex items-center gap-3 py-5">
        <Link
          to={back === "owner" ? "/owner" : "/"}
          aria-label={back === "owner" ? "Back to owner" : "Back to home"}
          className="print:hidden flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-colors active:bg-accent"
        >
          <ArrowLeft className="size-6" />
        </Link>
        <h1 className="font-display text-2xl font-semibold text-foreground">{title}</h1>
      </header>
      <main>{children}</main>
    </div>
  );
}
