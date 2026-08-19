import { useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import { LOAD_COLORS, acwrVerdict, fmtDuration, loadIntensity } from "../../lib/metrics";
import { WEEKDAY_SHORT, formatShort, todayISO } from "../../lib/date";
import { cn } from "../../lib/cn";

/**
 * Seven bars. Hand-rolled rather than pulled from a chart library so the
 * dashboard doesn't ship a charting bundle just for this — Recharts loads
 * only when the Trends view is opened.
 */
export function WeeklyLoad({ series, totalLoad, totalMinutes, sessionCount, acwrResult }) {
  const [hover, setHover] = useState(null);
  const today = todayISO();
  const max = Math.max(...series.map((d) => d.load), 1);

  return (
    <GlassCard lift className="animate-rise flex flex-col gap-5" style={{ animationDelay: "60ms" }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight">This week's load</h2>
          <p className="mt-0.5 text-sm text-ink-muted">Session RPE × duration, day by day.</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-extrabold tracking-tight tnum">{totalLoad}</div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            total load
          </div>
        </div>
      </div>

      <div className="relative">
        {hover != null && series[hover] && (
          <div className="glass glass-sm pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full px-3 py-1.5 text-center shadow-lg">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              {formatShort(series[hover].date)}
            </div>
            <div className="text-sm font-bold tnum">{series[hover].load} load</div>
          </div>
        )}

        {/* items-stretch + h-full on the column gives the bar track a real
            height, so the percentage heights below resolve against it. */}
        <div className="flex h-32 items-stretch gap-1.5 sm:gap-2">
          {series.map((d, i) => {
            const pct = (d.load / max) * 100;
            const intensity = loadIntensity(d.load, max);
            const isToday = d.date === today;
            return (
              <div key={d.date} className="flex h-full flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    role="img"
                    aria-label={`${formatShort(d.date)}: load ${d.load}`}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    className="w-full cursor-default rounded-t-md transition-all duration-300 ease-out hover:brightness-95"
                    style={{
                      height: d.load > 0 ? `max(${pct}%, 6px)` : "3px",
                      background: d.load > 0 ? LOAD_COLORS[intensity] : "var(--color-load-0)",
                      animation: "grow-bar 700ms cubic-bezier(0.22,0.9,0.32,1) both",
                      animationDelay: `${i * 55}ms`,
                      transformOrigin: "bottom",
                    }}
                  />
                </div>
                <span
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-wide",
                    isToday ? "text-ink" : "text-ink-faint",
                  )}
                >
                  {WEEKDAY_SHORT[i]?.[0] ?? ""}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-3 border-t border-ink/8 pt-4">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Sessions
          </dt>
          <dd className="mt-0.5 text-lg font-bold tnum">{sessionCount}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Time
          </dt>
          <dd className="mt-0.5 text-lg font-bold tnum">{fmtDuration(totalMinutes)}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            A:C ratio
          </dt>
          <dd className="mt-0.5 text-lg font-bold tnum">
            {acwrResult.ready ? acwrResult.ratio.toFixed(2) : "—"}
          </dd>
        </div>
      </dl>

      <p className="-mt-1 text-xs text-ink-muted">{acwrVerdict(acwrResult)}</p>
    </GlassCard>
  );
}
