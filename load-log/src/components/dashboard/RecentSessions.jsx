import { GlassCard } from "../ui/GlassCard";
import { EmptyState } from "../ui/EmptyState";
import { Icon } from "../ui/Icon";
import { fmtDuration, fmtPace } from "../../lib/metrics";
import { formatShort } from "../../lib/date";

const TYPE_META = {
  Run: { icon: "run", color: "var(--color-grad-1)" },
  Ride: { icon: "bike", color: "var(--color-grad-2)" },
  VirtualRide: { icon: "bike", color: "var(--color-grad-2)" },
  Walk: { icon: "run", color: "var(--color-ink-muted)" },
  Workout: { icon: "flame", color: "var(--color-warn)" },
};

export function RecentSessions({ activities, onConnect, stravaConnected }) {
  const recent = activities.slice(0, 6);

  return (
    <GlassCard lift className="animate-rise flex flex-col gap-4" style={{ animationDelay: "180ms" }}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight">Recent sessions</h2>
          <p className="mt-0.5 text-sm text-ink-muted">
            {stravaConnected ? "Synced from Strava." : "Connect Strava to pull these in automatically."}
          </p>
        </div>
      </div>

      {recent.length === 0 ? (
        <EmptyState
          icon="run"
          title="No sessions yet"
          message={
            stravaConnected
              ? "Nothing synced yet — hit refresh on the Strava card."
              : "Connect Strava, or add a session by hand when you log a day."
          }
          action={
            !stravaConnected && onConnect ? (
              <button type="button" className="btn btn-quiet" onClick={onConnect}>
                <Icon name="link" className="size-4" />
                Connect Strava
              </button>
            ) : null
          }
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {recent.map((a) => {
            const meta = TYPE_META[a.type] || TYPE_META.Workout;
            return (
              <li
                key={a.id}
                className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/50 px-3 py-2.5 transition-colors duration-200 hover:bg-white/80"
              >
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-xl"
                  style={{
                    background: `color-mix(in oklab, ${meta.color} 14%, transparent)`,
                    color: meta.color,
                  }}
                >
                  <Icon name={meta.icon} className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{a.name || a.type}</p>
                  <p className="text-xs text-ink-muted tnum">
                    {formatShort(a.date)}
                    {a.distanceKm ? ` · ${a.distanceKm.toFixed(1)} km` : ""}
                    {a.durationMin ? ` · ${fmtDuration(a.durationMin)}` : ""}
                    {a.type === "Run" && a.paceSecPerKm ? ` · ${fmtPace(a.paceSecPerKm)}` : ""}
                  </p>
                </div>
                {a.source === "strava" && (
                  <span className="shrink-0 rounded-full bg-[#fc4c02]/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#fc4c02]">
                    Strava
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </GlassCard>
  );
}
