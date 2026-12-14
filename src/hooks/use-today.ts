import { useSyncExternalStore } from "react";

import { todayInIndia } from "@/lib/format";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}

/** Today's date in Asia/Kolkata ("YYYY-MM-DD"); null until the page is running in the browser. */
export function useToday(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => todayInIndia(),
    () => null,
  );
}
