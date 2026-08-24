"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dayByDate, dayTss, planEnd, planStart, primarySport, sportColorVar, sportLabel } from "@/lib/loadlog/plan";
import type { LogMap } from "./store";
import { Panel } from "./ui";

const DOW = ["L", "M", "M", "J", "V", "S", "D"];
const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

function iso(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** Monday-first index for a JS day number. */
function mondayIndex(jsDay: number) {
  return (jsDay + 6) % 7;
}

export function TrainingCalendar({
  today,
  log,
  selected,
  onSelect,
}: {
  today: string;
  log: LogMap;
  selected: string;
  onSelect: (date: string) => void;
}) {
  const [y0, m0] = useMemo(() => {
    const [y, m] = today.split("-").map(Number);
    return [y, m - 1];
  }, [today]);
  const [cursor, setCursor] = useState({ y: y0, m: m0 });

  const maxTss = useMemo(() => {
    let max = 1;
    for (const { day } of dayByDate.values()) max = Math.max(max, dayTss(day));
    return max;
  }, []);

  const cells = useMemo(() => {
    const first = new Date(Date.UTC(cursor.y, cursor.m, 1));
    const daysInMonth = new Date(Date.UTC(cursor.y, cursor.m + 1, 0)).getUTCDate();
    const pad = mondayIndex(first.getUTCDay());
    const out: (string | null)[] = Array<null>(pad).fill(null);
    for (let d = 1; d <= daysInMonth; d++) out.push(iso(cursor.y, cursor.m, d));
    return out;
  }, [cursor]);

  const step = (delta: number) => {
    setCursor((c) => {
      const m = c.m + delta;
      if (m < 0) return { y: c.y - 1, m: 11 };
      if (m > 11) return { y: c.y + 1, m: 0 };
      return { y: c.y, m };
    });
  };

  // Month totals, planned vs actually ticked off.
  const summary = useMemo(() => {
    let planned = 0;
    let done = 0;
    for (const date of cells) {
      if (!date) continue;
      const entry = dayByDate.get(date);
      if (!entry) continue;
      const tss = dayTss(entry.day);
      planned += tss;
      if (log[date]?.done) done += tss;
    }
    return { planned, done };
  }, [cells, log]);

  return (
    <Panel
      id="calendar"
      title="Calendrier de charge"
      meta={`${summary.done} / ${summary.planned} TSS validés`}
      delay={120}
    >
      <div className="px-5 py-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <button
            onClick={() => step(-1)}
            aria-label="Mois précédent"
            className="lab-inset flex size-7 items-center justify-center text-(--lab-muted) transition-colors hover:text-(--lab-text)"
          >
            <ChevronLeft className="size-3.5" strokeWidth={2} />
          </button>
          <span className="lab-mono text-[11px] uppercase tracking-[0.16em] text-(--lab-dim)">
            {MONTHS[cursor.m]} {cursor.y}
          </span>
          <button
            onClick={() => step(1)}
            aria-label="Mois suivant"
            className="lab-inset flex size-7 items-center justify-center text-(--lab-muted) transition-colors hover:text-(--lab-text)"
          >
            <ChevronRight className="size-3.5" strokeWidth={2} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {DOW.map((d, i) => (
            <div key={i} className="lab-mono pb-1 text-center text-[9px] uppercase text-(--lab-faint)">
              {d}
            </div>
          ))}

          {cells.map((date, i) => {
            if (!date) return <div key={`pad-${i}`} />;

            const entry = dayByDate.get(date);
            const inPlan = Boolean(entry);
            const tss = entry ? dayTss(entry.day) : 0;
            const sport = entry ? primarySport(entry.day) : "rest";
            const isToday = date === today;
            const isSelected = date === selected;
            const done = log[date]?.done === true;
            // Bar height carries the planned load, so the block's shape is
            // legible without reading a single number.
            const fill = tss === 0 ? 0 : 0.2 + (tss / maxTss) * 0.8;

            return (
              <button
                key={date}
                onClick={() => onSelect(date)}
                aria-pressed={isSelected}
                title={
                  inPlan
                    ? `${date} — ${sportLabel[sport]}, ${tss} TSS${done ? " (validé)" : ""}`
                    : `${date} — hors plan`
                }
                className="lab-inset relative flex h-14 flex-col items-center justify-end gap-1 overflow-hidden px-1 pb-1.5 pt-1 transition-colors"
                style={{
                  borderColor: isSelected
                    ? "var(--lab-signal-line)"
                    : isToday
                      ? "var(--lab-line-hot)"
                      : undefined,
                  background: isSelected ? "var(--lab-signal-dim)" : undefined,
                  opacity: inPlan ? 1 : 0.38,
                }}
              >
                <span className="relative flex w-full flex-1 items-end justify-center">
                  {tss > 0 && (
                    <span
                      className="block w-[62%] rounded-t-[2px]"
                      style={{ height: `${fill * 100}%`, background: sportColorVar[sport], opacity: 0.8 }}
                    />
                  )}
                </span>
                <span className="lab-mono text-[10px] font-semibold leading-none text-(--lab-dim)">
                  {Number(date.slice(-2))}
                </span>
                {done && (
                  <span className="absolute right-1 top-1 size-1.5 rounded-full bg-(--lab-good)" aria-hidden />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-(--lab-line-soft) pt-3.5">
          {(["run", "bike", "strength"] as const).map((s) => (
            <span key={s} className="lab-mono flex items-center gap-1.5 text-[9.5px] text-(--lab-muted)">
              <span className="size-2 rounded-[2px]" style={{ background: sportColorVar[s] }} />
              {sportLabel[s]}
            </span>
          ))}
          <span className="lab-mono flex items-center gap-1.5 text-[9.5px] text-(--lab-muted)">
            <span className="size-1.5 rounded-full bg-(--lab-good)" />
            validé
          </span>
          <span className="lab-mono ml-auto text-[9.5px] text-(--lab-faint)">
            plan {planStart.slice(5)} → {planEnd.slice(5)}
          </span>
        </div>
      </div>
    </Panel>
  );
}
