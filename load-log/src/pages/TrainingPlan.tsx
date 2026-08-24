import { useMemo, useState } from "react";
import { GlassCard, SectionTitle } from "../components/ui/GlassCard";
import type { AppData } from "../lib/useAppData";
import { actualLoad, shortDate } from "../lib/metrics";
import {
  dayTss,
  primarySport,
  resolveDay,
  sportColorVar,
  sportLabel,
  weeks,
  type PlanDay,
  type PlanWeek,
} from "../lib/plan";

const DOW_ORDER = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

export function TrainingPlan({ data, onLogDay }: { data: AppData; onLogDay: (date: string) => void }) {
  const { today, entries, activitiesByDay } = data;
  const currentWeekId = resolveDay(today).week.id;
  const [weekId, setWeekId] = useState(currentWeekId);
  const week = weeks.find((w) => w.id === weekId) ?? weeks[0];

  const maxTss = useMemo(() => Math.max(...weeks.flatMap((w) => w.days.map(dayTss)), 1), []);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-medium text-ink-muted">Plan d&apos;entraînement</p>
        <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          {week.label} · <span className="grad-text">{week.phase}</span>
        </h1>
        <p className="mt-2 max-w-[54ch] text-[13px] leading-relaxed text-ink-muted">{week.focus}</p>
      </header>

      {/* Block selector */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {weeks.map((w) => {
          const on = w.id === weekId;
          return (
            <button
              key={w.id}
              onClick={() => setWeekId(w.id)}
              aria-pressed={on}
              className={`flex-shrink-0 rounded-full px-4 py-2 text-[12px] font-semibold transition-all duration-200 ${
                on ? "grad-bg text-white shadow-sm" : "btn-ghost"
              }`}
            >
              {w.id}
              {w.id === currentWeekId && !on && (
                <span className="ml-1.5 inline-block size-1.5 rounded-full bg-accent-violet align-middle" />
              )}
            </button>
          );
        })}
      </div>

      {/* Week targets */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Target label="Course" value={week.targets.runKm} unit="km" color="var(--color-sport-run)" />
        <Target label="Vélo" value={week.targets.bikeKm} unit="km" color="var(--color-sport-bike)" />
        <Target label="Charge" value={week.targets.tss} unit="TSS" />
        <Target label="Volume" value={week.targets.hours} unit="h" />
      </div>

      {/* Calendar grid */}
      <section>
        <SectionTitle title="Semaine" note="prévu vs réalisé" />
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
          {DOW_ORDER.map((d) => (
            <div key={d} className="pb-1 text-center text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
              {d}
            </div>
          ))}
          {buildGrid(week).map((cell, i) =>
            cell === null ? (
              <div key={`pad-${i}`} />
            ) : (
              <DayCell
                key={cell.date}
                day={cell}
                isToday={cell.date === today}
                maxTss={maxTss}
                actual={actualLoad(cell.date, entries, activitiesByDay)}
                completed={entries[cell.date]?.completed === true}
                onClick={() => onLogDay(cell.date)}
              />
            ),
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
          {(["run", "bike", "strength", "rest"] as const).map((s) => (
            <span key={s} className="flex items-center gap-1.5 text-[11px] text-ink-muted">
              <span className="size-2 rounded-sm" style={{ background: sportColorVar[s] }} />
              {sportLabel[s]}
            </span>
          ))}
        </div>
      </section>

      {/* Day list */}
      <section>
        <SectionTitle title="Détail" note={`${week.days.length} jours`} />
        <div className="flex flex-col gap-2.5">
          {week.days.map((d, i) => {
            const done = entries[d.date]?.completed === true;
            const actual = actualLoad(d.date, entries, activitiesByDay);
            return (
              <GlassCard
                key={d.date}
                interactive
                delay={i * 40}
                as="article"
                className={`p-4 ${d.date === today ? "ring-1 ring-accent-violet/40" : ""}`}
              >
                <div className="mb-2.5 flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-soft">{d.dow}</span>
                    <span className="text-[11px] text-ink-faint">{shortDate(d.date)}</span>
                    {d.date === today && (
                      <span className="grad-bg rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                        Auj.
                      </span>
                    )}
                  </div>
                  <span className={`text-[11px] font-semibold ${done ? "text-good" : "text-ink-faint"}`}>
                    {actual > 0 ? `${actual} TSS réalisés` : done ? "réalisé" : `${dayTss(d)} TSS prévus`}
                  </span>
                </div>

                <ul className="flex flex-col gap-2">
                  {d.sessions.map((s, si) => (
                    <li key={si} className="flex items-baseline gap-2.5">
                      <span
                        className="size-2 flex-shrink-0 translate-y-[3px] rounded-full"
                        style={{ background: sportColorVar[s.sport] }}
                        aria-hidden
                      />
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium leading-snug text-ink">{s.title}</p>
                        <p className="text-[11px] text-ink-muted">
                          {[sportLabel[s.sport], s.km ? `${s.km} km` : null, s.pace]
                            .filter(Boolean)
                            .join("  ·  ")}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>

                {d.note && (
                  <p className="mt-3 rounded-xl bg-accent-violet/8 px-3 py-2 text-[11.5px] leading-relaxed text-ink-soft">
                    {d.note}
                  </p>
                )}
              </GlassCard>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/** Pads the week so the first day lands under its weekday column. */
function buildGrid(week: PlanWeek): (PlanDay | null)[] {
  const first = week.days[0];
  const pad = Math.max(0, DOW_ORDER.indexOf(first.dow));
  return [...Array<null>(pad).fill(null), ...week.days];
}

function DayCell({
  day,
  isToday,
  maxTss,
  actual,
  completed,
  onClick,
}: {
  day: PlanDay;
  isToday: boolean;
  maxTss: number;
  actual: number;
  completed: boolean;
  onClick: () => void;
}) {
  const tss = dayTss(day);
  const sport = primarySport(day);
  // The bar's height carries the planned load, so the week's shape is
  // readable at a glance rather than being encoded in opacity alone.
  const fill = tss === 0 ? 0 : 0.18 + (tss / maxTss) * 0.82;

  return (
    <button
      onClick={onClick}
      title={`${day.dow} ${shortDate(day.date)} — ${tss} TSS prévus${actual ? `, ${actual} réalisés` : ""}`}
      className="glass-lift group relative flex h-[72px] flex-col items-center justify-end gap-1 overflow-hidden rounded-xl border border-white/60 bg-white/45 px-1 pb-1.5 pt-1 transition-all duration-200"
      style={isToday ? { borderColor: "color-mix(in oklab, var(--color-accent-violet) 55%, transparent)" } : undefined}
    >
      <span className="relative flex w-full flex-1 items-end justify-center">
        <span
          className="block w-[70%] rounded-t-[3px]"
          style={{
            height: `${Math.max(fill * 100, tss === 0 ? 0 : 8)}%`,
            background: sportColorVar[sport],
            opacity: 0.85,
          }}
          aria-hidden
        />
      </span>
      <span className="text-[11px] font-semibold leading-none text-ink">{day.date.slice(-2)}</span>
      <span className="text-[9px] leading-none text-ink-faint">{tss || "—"}</span>
      {completed && (
        <span className="absolute right-1 top-1 size-1.5 rounded-full bg-good" aria-label="réalisé" />
      )}
    </button>
  );
}

function Target({ label, value, unit, color }: { label: string; value: number; unit: string; color?: string }) {
  return (
    <GlassCard interactive className="p-4">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted">{label}</p>
      <p className="stat-figure mt-2 text-xl font-semibold tracking-tight" style={color ? { color } : undefined}>
        {value}
        <span className="ml-1 text-[11px] font-medium text-ink-muted">{unit}</span>
      </p>
    </GlassCard>
  );
}
