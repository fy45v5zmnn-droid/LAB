"use client";

import { useEffect, useState } from "react";
import { meta } from "@/lib/loadlog/plan";

/**
 * Today's date as an ISO day string.
 *
 * Renders the plan's own start date on the server and during first paint,
 * then swaps to the browser's real date after mount — reading the clock
 * during render would make SSR and client markup disagree.
 */
export function useToday(): string {
  const [iso, setIso] = useState(meta.createdAt);
  useEffect(() => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIso(local);
  }, []);
  return iso;
}
