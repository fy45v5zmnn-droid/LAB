import { useCallback, useEffect, useMemo, useState } from "react";
import {
  loadActivities,
  loadEntries,
  saveActivities,
  saveEntry as persistEntry,
  type Activity,
  type DayEntry,
  type EntryMap,
} from "./storage";
import { computeBaseline, groupActivitiesByDay, todayIso } from "./metrics";

/**
 * Single source of app state.
 *
 * Storage is read once after mount rather than during render: on the
 * very first paint there is no `window`-backed data yet, and reading it
 * inline would make the first render depend on a side effect.
 */
export function useAppData() {
  const [entries, setEntries] = useState<EntryMap>({});
  const [activities, setActivities] = useState<Activity[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [today, setToday] = useState(todayIso());

  useEffect(() => {
    // Synchronising with an external system (browser storage), which is
    // exactly what an effect is for; it cannot be read during render.
    // oxlint-disable-next-line react/set-state-in-effect
    setEntries(loadEntries());
    setActivities(loadActivities());
    setHydrated(true);
  }, []);

  // A dashboard left open overnight should roll over to the new day.
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = todayIso();
      setToday((prev) => (prev === now ? prev : now));
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const saveEntry = useCallback((entry: DayEntry) => {
    setEntries(persistEntry(entry));
  }, []);

  const replaceActivities = useCallback((list: Activity[]) => {
    saveActivities(list);
    setActivities(list);
  }, []);

  const activitiesByDay = useMemo(() => groupActivitiesByDay(activities), [activities]);

  const entriesSorted = useMemo(
    () => Object.values(entries).sort((a, b) => a.date.localeCompare(b.date)),
    [entries],
  );

  const baseline = useMemo(() => computeBaseline(entriesSorted), [entriesSorted]);

  return {
    entries,
    entriesSorted,
    activities,
    activitiesByDay,
    baseline,
    hydrated,
    today,
    saveEntry,
    replaceActivities,
    setEntries,
  };
}

export type AppData = ReturnType<typeof useAppData>;
