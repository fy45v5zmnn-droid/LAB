import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { GlassCard } from "../ui/GlassCard";
import { EmptyState } from "../ui/EmptyState";
import { ChartTooltip } from "./ChartTooltip";
import {
  LOAD_COLORS,
  dailyLoadSeries,
  deriveRecovery,
  loadIntensity,
} from "../../lib/metrics";
import { formatShort, lastNDays } from "../../lib/date";
import { cn } from "../../lib/cn";

const RANGES = [
  { id: 14, label: "14d" },
  { id: 30, label: "30d" },
  { id: 90, label: "90d" },
];

const AXIS = {
  axisLine: false,
  tickLine: false,
  tick: { fontSize: 11, fill: "var(--color-ink-faint)", fontWeight: 600 },
};

export function TrendsView({ entries, activities }) {
  const [range, setRange] = useState(30);

  const dates = useMemo(() => lastNDays(range), [range]);

  const data = useMemo(() => {
    const loadSeries = dailyLoadSeries(activities, entries, dates);
    const loadByDate = new Map(loadSeries.map((d) => [d.date, d.load]));
    const actsByDate = new Map();
    for (const a of activities) {
      actsByDate.set(a.date, (actsByDate.get(a.date) || 0) + (a.distanceKm || 0));
    }
    const entryByDate = new Map(entries.map((e) => [e.date, e]));

    return dates.map((date) => {
      const recovery = deriveRecovery(entries, date);
      const e = entryByDate.get(date);
      return {
        date,
        label: formatShort(date),
        recovery: recovery?.score ?? null,
        load: loadByDate.get(date) || 0,
        km: Number((actsByDate.get(date) || 0).toFixed(1)),
        sleep: e?.sleepHours ?? null,
        hrv: e?.hrv ?? null,
      };
    });
  }, [dates, entries, activities]);

  const hasRecovery = data.some((d) => d.recovery != null);
  const hasLoad = data.some((d) => d.load > 0);
  const hasVolume = data.some((d) => d.km > 0);
  const hasHrv = data.some((d) => d.hrv != null);
  const maxLoad = Math.max(...data.map((d) => d.load), 1);

  // Fewer ticks on longer ranges so the axis stays readable on a phone.
  const tickInterval = range <= 14 ? 1 : range <= 30 ? 4 : 13;

  // A line with one or two points draws nothing when dots are hidden, so show
  // dots while the series is still sparse and drop them once it's dense.
  const dotsFor = (key) => {
    const n = data.filter((d) => d[key] != null).length;
    return n <= 8 ? { r: 3, strokeWidth: 2, stroke: "#fff" } : false;
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">Trends</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            How recovery, load and volume have moved together.
          </p>
        </div>
        <div
          role="tablist"
          aria-label="Time range"
          className="glass glass-sm flex gap-1 p-1"
        >
          {RANGES.map((r) => (
            <button
              key={r.id}
              role="tab"
              aria-selected={range === r.id}
              onClick={() => setRange(r.id)}
              className={cn(
                "cursor-pointer rounded-xl px-3.5 py-1.5 text-[13px] font-semibold transition-all duration-200",
                range === r.id
                  ? "gradient-bg text-white shadow-[0_4px_12px_-5px_rgba(139,92,246,0.9)]"
                  : "text-ink-muted hover:bg-white/70 hover:text-ink",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <GlassCard rule className="animate-rise flex flex-col gap-4">
        <div>
          <h2 className="text-base font-bold tracking-tight">Recovery</h2>
          <p className="mt-0.5 text-sm text-ink-muted">
            Higher is better. Gaps are days you didn't log.
          </p>
        </div>
        {hasRecovery ? (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="recoveryFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.34} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="recoveryStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="55%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(20,22,31,0.06)" vertical={false} />
                <XAxis dataKey="label" interval={tickInterval} {...AXIS} dy={4} />
                <YAxis domain={[0, 100]} width={44} {...AXIS} />
                <Tooltip
                  content={<ChartTooltip formatter={(v) => [`${v}%`, "recovery"]} />}
                  cursor={{ stroke: "rgba(20,22,31,0.16)", strokeWidth: 1 }}
                />
                <Area
                  type="monotone"
                  dataKey="recovery"
                  stroke="url(#recoveryStroke)"
                  strokeWidth={2.5}
                  fill="url(#recoveryFill)"
                  connectNulls
                  dot={dotsFor("recovery")}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
                  animationDuration={900}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState
            icon="trend"
            title="No recovery data yet"
            message="Log sleep, HRV or resting HR for a few days and this fills in."
          />
        )}
      </GlassCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard className="animate-rise flex flex-col gap-4" style={{ animationDelay: "60ms" }}>
          <div>
            <h2 className="text-base font-bold tracking-tight">Training load</h2>
            <p className="mt-0.5 text-sm text-ink-muted">Session RPE × duration, per day.</p>
          </div>
          {hasLoad ? (
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke="rgba(20,22,31,0.06)" vertical={false} />
                  <XAxis dataKey="label" interval={tickInterval} {...AXIS} dy={4} />
                  <YAxis width={44} {...AXIS} />
                  <Tooltip
                    cursor={{ fill: "rgba(20,22,31,0.04)" }}
                    content={<ChartTooltip formatter={(v) => [`${v}`, "load"]} />}
                  />
                  <Bar dataKey="load" radius={[5, 5, 3, 3]} animationDuration={800}>
                    {data.map((d, i) => (
                      <Cell key={i} fill={LOAD_COLORS[loadIntensity(d.load, maxLoad)]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              icon="flame"
              title="No load yet"
              message="Sessions with a duration and an RPE build this chart."
            />
          )}
        </GlassCard>

        <GlassCard className="animate-rise flex flex-col gap-4" style={{ animationDelay: "120ms" }}>
          <div>
            <h2 className="text-base font-bold tracking-tight">Volume</h2>
            <p className="mt-0.5 text-sm text-ink-muted">Distance covered per day.</p>
          </div>
          {hasVolume ? (
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="kmFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(20,22,31,0.06)" vertical={false} />
                  <XAxis dataKey="label" interval={tickInterval} {...AXIS} dy={4} />
                  <YAxis width={44} {...AXIS} />
                  <Tooltip
                    content={<ChartTooltip formatter={(v) => [`${v} km`, "distance"]} />}
                    cursor={{ stroke: "rgba(20,22,31,0.16)", strokeWidth: 1 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="km"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    fill="url(#kmFill)"
                    dot={dotsFor("km")}
                    activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
                    animationDuration={900}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              icon="run"
              title="No distance yet"
              message="Sync Strava or add a session with a distance."
            />
          )}
        </GlassCard>
      </div>

      {hasHrv && (
        <GlassCard className="animate-rise flex flex-col gap-4" style={{ animationDelay: "180ms" }}>
          <div>
            <h2 className="text-base font-bold tracking-tight">HRV</h2>
            <p className="mt-0.5 text-sm text-ink-muted">
              Read the trend against your own baseline, not against anyone else's numbers.
            </p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="rgba(20,22,31,0.06)" vertical={false} />
                <XAxis dataKey="label" interval={tickInterval} {...AXIS} dy={4} />
                <YAxis width={44} {...AXIS} domain={["dataMin - 6", "dataMax + 6"]} />
                <Tooltip
                  content={<ChartTooltip formatter={(v) => [`${v} ms`, "rMSSD"]} />}
                  cursor={{ stroke: "rgba(20,22,31,0.16)", strokeWidth: 1 }}
                />
                <Line
                  type="monotone"
                  dataKey="hrv"
                  stroke="#ec4899"
                  strokeWidth={2.5}
                  connectNulls
                  dot={dotsFor("hrv")}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
                  animationDuration={900}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
