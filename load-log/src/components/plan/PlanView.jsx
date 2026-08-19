import { useMemo, useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { SlidePanel } from "../ui/SlidePanel";
import {
  LOAD_COLORS,
  fmtDuration,
  loadIntensity,
  sessionLoad,
  sumBy,
} from "../../lib/metrics";
import {
  MONTH_NAMES,
  WEEKDAY_SHORT,
  addMonths,
  daysInMonth,
  formatLong,
  startOfMonth,
  todayISO,
  weekday,
} from "../../lib/date";
import { cn } from "../../lib/cn";

const SESSION_TYPES = ["Run", "Ride", "Workout", "Rest"];

export function PlanView({ activitiesByDate, planByDate, entryByDate, onSetPlan, onRemovePlan }) {
  const today = todayISO();
  const [cursor, setCursor] = useState(() => startOfMonth(today));
  const [selected, setSelected] = useState(null);

  const [y, m] = cursor.split("-").map(Number);
  const total = daysInMonth(cursor);

  // Monday-based grid: pad the leading cells so the 1st lands under its weekday.
  const firstWeekday = weekday(cursor); // 0 = Sun
  const leadingBlanks = firstWeekday === 0 ? 6 : firstWeekday - 1;

  const cells = useMemo(() => {
    const out = [];
    for (let i = 0; i < leadingBlanks; i++) out.push(null);
    for (let d = 1; d <= total; d++) {
      out.push(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
    }
    while (out.length % 7 !== 0) out.push(null);
    return out;
  }, [leadingBlanks, total, y, m]);

  // Load per day, so the calendar can colour-code intensity.
  const loadByDate = useMemo(() => {
    const map = new Map();
    for (const [date, acts] of activitiesByDate.entries()) {
      const rpe = entryByDate.get(date)?.rpe;
      map.set(date, sumBy(acts, (a) => sessionLoad(a, rpe)));
    }
    return map;
  }, [activitiesByDate, entryByDate]);

  const maxLoad = Math.max(...[...loadByDate.values()], 1);

  const monthActivities = useMemo(
    () => cells.filter(Boolean).flatMap((d) => activitiesByDate.get(d) || []),
    [cells, activitiesByDate],
  );

  const completedCount = monthActivities.length;
  const plannedCount = cells.filter((d) => d && planByDate.has(d)).length;
  const monthMinutes = sumBy(monthActivities, (a) => a.durationMin);

  const selectedPlan = selected ? planByDate.get(selected) : null;
  const selectedActs = selected ? activitiesByDate.get(selected) || [] : [];

  return (
    <div className="flex flex-col gap-5">
      <GlassCard rule className="animate-rise flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              {MONTH_NAMES[m - 1]} {y}
            </h1>
            <p className="mt-0.5 text-sm text-ink-muted">
              {completedCount} completed · {plannedCount} planned · {fmtDuration(monthMinutes)}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCursor(addMonths(cursor, -1))}
              aria-label="Previous month"
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-ink/8 bg-white/70 text-ink-soft transition-all duration-200 hover:bg-white hover:text-ink"
            >
              <Icon name="chevronLeft" className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setCursor(startOfMonth(today))}
              className="btn btn-quiet min-h-10 px-3.5 text-[13px]"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setCursor(addMonths(cursor, 1))}
              aria-label="Next month"
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-ink/8 bg-white/70 text-ink-soft transition-all duration-200 hover:bg-white hover:text-ink"
            >
              <Icon name="chevronRight" className="size-4" />
            </button>
          </div>
        </div>

        <div>
          <div className="mb-2 grid grid-cols-7 gap-1.5 sm:gap-2">
            {WEEKDAY_SHORT.map((w) => (
              <div
                key={w}
                className="text-center text-[10px] font-bold uppercase tracking-wider text-ink-faint"
              >
                <span className="sm:hidden">{w[0]}</span>
                <span className="hidden sm:inline">{w}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {cells.map((date, i) => {
              if (!date) return <div key={`b${i}`} />;
              const load = loadByDate.get(date) || 0;
              const intensity = loadIntensity(load, maxLoad);
              const planned = planByDate.get(date);
              const done = (activitiesByDate.get(date) || []).length > 0;
              const isToday = date === today;

              return (
                <button
                  key={date}
                  type="button"
                  onClick={() => setSelected(date)}
                  aria-label={`${formatLong(date)}${done ? ", completed" : planned ? ", planned" : ""}`}
                  className={cn(
                    // Square on phones so the grid stays tappable; capped on
                    // wider screens so a full month fits without scrolling.
                    "group relative aspect-square cursor-pointer rounded-xl border p-1 transition-all duration-200 sm:aspect-auto sm:h-20 sm:rounded-2xl sm:p-2 lg:h-24",
                    "hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-10px_rgba(20,22,31,0.3)]",
                    isToday
                      ? "border-[color-mix(in_oklab,var(--color-grad-2)_60%,transparent)] ring-2 ring-[color-mix(in_oklab,var(--color-grad-2)_22%,transparent)]"
                      : "border-white/60",
                  )}
                  style={{ background: intensity ? LOAD_COLORS[intensity] : "rgba(255,255,255,0.5)" }}
                >
                  <span
                    className={cn(
                      "absolute left-1.5 top-1 text-[11px] font-bold tnum sm:text-xs",
                      intensity >= 3 ? "text-white" : "text-ink-soft",
                    )}
                  >
                    {Number(date.slice(8))}
                  </span>

                  <span className="absolute inset-x-1 bottom-1 flex items-center justify-center gap-0.5">
                    {planned && !done && (
                      <span className="size-1.5 rounded-full border border-ink/35" />
                    )}
                    {done && (
                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          intensity >= 3 ? "bg-white" : "bg-[var(--color-grad-2)]",
                        )}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* legend — the colour ramp means something, so say what */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-ink/8 pt-4 text-[11px] text-ink-muted">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold">Load</span>
            {LOAD_COLORS.map((c, i) => (
              <span
                key={i}
                className="size-3 rounded-[4px] border border-white/70"
                style={{ background: c }}
                title={i === 0 ? "None" : `Level ${i}`}
              />
            ))}
            <span>more</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-[var(--color-grad-2)]" />
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full border border-ink/35" />
            <span>Planned</span>
          </div>
        </div>
      </GlassCard>

      <DayPanel
        date={selected}
        plan={selectedPlan}
        activities={selectedActs}
        entry={selected ? entryByDate.get(selected) : null}
        onClose={() => setSelected(null)}
        onSetPlan={onSetPlan}
        onRemovePlan={onRemovePlan}
      />
    </div>
  );
}

function DayPanel({ date, plan, activities, entry, onClose, onSetPlan, onRemovePlan }) {
  const [type, setType] = useState("Run");
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");

  const open = Boolean(date);

  function addPlan(e) {
    e.preventDefault();
    onSetPlan(date, {
      type,
      title: title.trim() || `${type} session`,
      target: target.trim() || undefined,
    });
    setTitle("");
    setTarget("");
  }

  return (
    <SlidePanel
      open={open}
      onClose={onClose}
      title={date ? formatLong(date) : ""}
      subtitle="What was planned, and what actually happened."
    >
      <div className="flex flex-col gap-6">
        <section>
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            Completed
          </h3>
          {activities.length === 0 ? (
            <p className="mt-2 text-sm text-ink-muted">Nothing logged for this day.</p>
          ) : (
            <ul className="mt-2 flex flex-col gap-2">
              {activities.map((a) => (
                <li
                  key={a.id}
                  className="rounded-2xl border border-white/60 bg-white/55 px-3.5 py-2.5"
                >
                  <p className="text-sm font-semibold">{a.name || a.type}</p>
                  <p className="mt-0.5 text-xs text-ink-muted tnum">
                    {a.distanceKm ? `${a.distanceKm.toFixed(1)} km · ` : ""}
                    {fmtDuration(a.durationMin)}
                    {a.elevationM ? ` · ${a.elevationM} m` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {entry && (
          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              How it felt
            </h3>
            <div className="mt-2 rounded-2xl border border-white/60 bg-white/55 px-3.5 py-3 text-sm">
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-ink-soft tnum">
                {entry.recovery != null && <span>Recovery {entry.recovery}%</span>}
                {entry.sleepHours != null && <span>Sleep {entry.sleepHours}h</span>}
                {entry.rpe != null && <span>RPE {entry.rpe}</span>}
              </div>
              {entry.notes && <p className="mt-2 italic text-ink-muted">“{entry.notes}”</p>}
            </div>
          </section>
        )}

        <section>
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            Planned
          </h3>
          {plan ? (
            <div className="mt-2 flex items-start justify-between gap-3 rounded-2xl border border-white/60 bg-white/55 px-3.5 py-2.5">
              <div>
                <p className="text-sm font-semibold">{plan.title}</p>
                {plan.target && <p className="mt-0.5 text-xs text-ink-muted">{plan.target}</p>}
              </div>
              <button
                type="button"
                onClick={() => onRemovePlan(date)}
                aria-label="Remove planned session"
                className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-ink-faint transition-colors hover:bg-bad/10 hover:text-bad"
              >
                <Icon name="trash" className="size-4" />
              </button>
            </div>
          ) : (
            <form onSubmit={addPlan} className="mt-2 flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <select
                  className="field"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  aria-label="Session type"
                >
                  {SESSION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <input
                  className="field"
                  placeholder="Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  aria-label="Session title"
                />
              </div>
              <input
                className="field"
                placeholder="Target — e.g. 8 km @ 5:10/km"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                aria-label="Session target"
              />
              <Button variant="primary" type="submit">
                <Icon name="plus" className="size-4" />
                Add to plan
              </Button>
            </form>
          )}
        </section>
      </div>
    </SlidePanel>
  );
}
