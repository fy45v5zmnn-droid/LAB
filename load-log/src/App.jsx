import { Suspense, lazy, useCallback, useMemo, useState } from "react";
import { Nav } from "./components/layout/Nav";
import { RecoveryHero } from "./components/dashboard/RecoveryHero";
import { WeeklyLoad } from "./components/dashboard/WeeklyLoad";
import { QuickStats } from "./components/dashboard/QuickStats";
import { RecentSessions } from "./components/dashboard/RecentSessions";
import { StravaCard } from "./components/strava/StravaCard";
import { PlanView } from "./components/plan/PlanView";
import { EntryPanel } from "./components/entry/EntryPanel";
import { SkeletonCard } from "./components/ui/EmptyState";

// Recharts is only needed here, so it downloads on first visit to Trends
// rather than on every dashboard load.
const TrendsView = lazy(() =>
  import("./components/trends/TrendsView").then((m) => ({ default: m.TrendsView })),
);
import { useAppData } from "./lib/useAppData";
import { acwr, dailyLoadSeries, deriveRecovery, sumBy } from "./lib/metrics";
import { rangeISO, startOfWeek, todayISO } from "./lib/date";
import { isConnected } from "./lib/strava";

export default function App() {
  const [view, setView] = useState("home");
  const [entryOpen, setEntryOpen] = useState(false);

  const data = useAppData();
  const today = todayISO();

  const recovery = useMemo(
    () => deriveRecovery(data.entries, today),
    [data.entries, today],
  );

  const weekDates = useMemo(() => {
    const start = startOfWeek(today);
    return rangeISO(start, addSix(start));
  }, [today]);

  const weekSeries = useMemo(
    () => dailyLoadSeries(data.activities, data.entries, weekDates),
    [data.activities, data.entries, weekDates],
  );

  const weekActivities = useMemo(
    () => data.activities.filter((a) => weekDates.includes(a.date)),
    [data.activities, weekDates],
  );

  const acwrResult = useMemo(
    () => acwr(data.activities, data.entries),
    [data.activities, data.entries],
  );

  const todayEntry = data.entryByDate.get(today) || null;
  const history = useMemo(
    () => data.sortedEntries.filter((e) => e.date < today),
    [data.sortedEntries, today],
  );

  const handleStravaActivities = useCallback(
    (activities) => data.mergeActivities(activities),
    [data],
  );

  return (
    <div className="min-h-dvh">
      <Nav view={view} onChange={setView} onLog={() => setEntryOpen(true)} />

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pb-12 sm:pt-8">
        {view === "home" && (
          <div className="flex flex-col gap-5">
            <RecoveryHero
              date={today}
              recovery={recovery}
              onLog={() => setEntryOpen(true)}
            />

            <QuickStats today={todayEntry} history={history} />

            <div className="grid gap-5 lg:grid-cols-2">
              <WeeklyLoad
                series={weekSeries}
                totalLoad={weekSeries.reduce((a, b) => a + b.load, 0)}
                totalMinutes={sumBy(weekActivities, (a) => a.durationMin)}
                sessionCount={weekActivities.length}
                acwrResult={acwrResult}
              />
              <div className="flex flex-col gap-5">
                <RecentSessions
                  activities={data.activities}
                  stravaConnected={isConnected()}
                />
                <StravaCard onActivities={handleStravaActivities} />
              </div>
            </div>
          </div>
        )}

        {view === "plan" && (
          <PlanView
            activitiesByDate={data.activitiesByDate}
            planByDate={data.planByDate}
            entryByDate={data.entryByDate}
            onSetPlan={data.togglePlanned}
            onRemovePlan={data.removePlanned}
          />
        )}

        {view === "trends" && (
          <Suspense
            fallback={
              <div className="flex flex-col gap-5">
                <SkeletonCard lines={6} />
                <SkeletonCard lines={5} />
              </div>
            }
          >
            <TrendsView entries={data.entries} activities={data.activities} />
          </Suspense>
        )}
      </main>

      <EntryPanel
        open={entryOpen}
        onClose={() => setEntryOpen(false)}
        existing={todayEntry}
        onSave={data.upsertEntry}
        onAddActivity={data.addActivity}
      />
    </div>
  );
}

function addSix(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + 6);
  return dt.toISOString().slice(0, 10);
}
