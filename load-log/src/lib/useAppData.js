import { useCallback, useMemo } from "react";
import { useStored, uid } from "./storage";
import { byDateAsc } from "./metrics";

/**
 * Single access point for the app's persisted data:
 *   entries    — one subjective/recovery record per day
 *   activities — sessions, from Strava or entered by hand
 *   plan       — planned sessions keyed by date
 */
export function useAppData() {
  const [entries, setEntries] = useStored("entries", []);
  const [activities, setActivities] = useStored("activities", []);
  const [plan, setPlan] = useStored("plan", []);

  const upsertEntry = useCallback(
    (entry) => {
      setEntries((prev) => {
        const idx = prev.findIndex((e) => e.date === entry.date);
        if (idx === -1) return [...prev, { id: uid("entry"), ...entry }];
        const next = [...prev];
        next[idx] = { ...next[idx], ...entry };
        return next;
      });
    },
    [setEntries],
  );

  const removeEntry = useCallback(
    (date) => setEntries((prev) => prev.filter((e) => e.date !== date)),
    [setEntries],
  );

  const addActivity = useCallback(
    (activity) => setActivities((prev) => [{ id: uid("act"), ...activity }, ...prev]),
    [setActivities],
  );

  const removeActivity = useCallback(
    (id) => setActivities((prev) => prev.filter((a) => a.id !== id)),
    [setActivities],
  );

  /**
   * Merges freshly fetched Strava activities in, keyed by their Strava id so
   * re-syncing never duplicates a session.
   */
  const mergeActivities = useCallback(
    (incoming) => {
      setActivities((prev) => {
        const byKey = new Map();
        for (const a of prev) byKey.set(a.stravaId ? `s${a.stravaId}` : a.id, a);
        for (const a of incoming) {
          const key = a.stravaId ? `s${a.stravaId}` : uid("act");
          byKey.set(key, { id: byKey.get(key)?.id || uid("act"), ...a });
        }
        return [...byKey.values()].sort((x, y) => (x.date < y.date ? 1 : -1));
      });
    },
    [setActivities],
  );

  const togglePlanned = useCallback(
    (date, patch) => {
      setPlan((prev) => {
        const idx = prev.findIndex((p) => p.date === date);
        if (idx === -1) return [...prev, { id: uid("plan"), date, ...patch }];
        const next = [...prev];
        next[idx] = { ...next[idx], ...patch };
        return next;
      });
    },
    [setPlan],
  );

  const removePlanned = useCallback(
    (date) => setPlan((prev) => prev.filter((p) => p.date !== date)),
    [setPlan],
  );

  const entryByDate = useMemo(() => new Map(entries.map((e) => [e.date, e])), [entries]);
  const planByDate = useMemo(() => new Map(plan.map((p) => [p.date, p])), [plan]);
  const activitiesByDate = useMemo(() => {
    const m = new Map();
    for (const a of activities) {
      if (!m.has(a.date)) m.set(a.date, []);
      m.get(a.date).push(a);
    }
    return m;
  }, [activities]);

  const sortedEntries = useMemo(() => byDateAsc(entries), [entries]);

  const clearAll = useCallback(() => {
    setEntries([]);
    setActivities([]);
    setPlan([]);
  }, [setEntries, setActivities, setPlan]);

  return {
    entries,
    sortedEntries,
    activities,
    plan,
    entryByDate,
    planByDate,
    activitiesByDate,
    upsertEntry,
    removeEntry,
    addActivity,
    removeActivity,
    mergeActivities,
    togglePlanned,
    removePlanned,
    clearAll,
  };
}
