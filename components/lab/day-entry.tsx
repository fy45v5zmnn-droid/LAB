"use client";

import { dayByDate, dayKm, dayTss, sportColorVar, sportLabel } from "@/lib/loadlog/plan";
import { shortDate } from "@/lib/loadlog/plan";
import type { DayLog, LogMap } from "./store";
import { Panel, Tag } from "./ui";

const FIELDS: { key: keyof DayLog; label: string; unit: string; step?: string; min?: number; max?: number }[] = [
  { key: "hrv", label: "HRV", unit: "ms", min: 0, max: 300 },
  { key: "rhr", label: "FC repos", unit: "bpm", min: 20, max: 140 },
  { key: "sleep", label: "Sommeil", unit: "h", step: "0.1", min: 0, max: 16 },
  { key: "weight", label: "Poids", unit: "kg", step: "0.1", min: 30, max: 150 },
];

export function DayEntry({
  date,
  log,
  onPatch,
}: {
  date: string;
  log: LogMap;
  onPatch: (date: string, changes: Partial<DayLog>) => void;
}) {
  const entry = log[date];
  const planned = dayByDate.get(date);
  const day = planned?.day;

  const num = (v: string) => {
    const n = parseFloat(v);
    return v.trim() === "" || Number.isNaN(n) ? undefined : n;
  };
  const val = (k: keyof DayLog) => {
    const v = entry?.[k];
    return typeof v === "number" ? String(v) : "";
  };

  return (
    <Panel title="Saisie du jour" meta={shortDate(date)} delay={60}>
      <div className="px-5 py-4">
        {day ? (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Tag tone="var(--lab-signal)">{planned.week.phase}</Tag>
              {dayKm(day) > 0 && <Tag>{dayKm(day)} km</Tag>}
              <Tag>{dayTss(day)} TSS</Tag>
            </div>

            <ul className="mb-5 flex flex-col gap-3">
              {day.sessions.map((s, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span
                    className="mt-1.5 size-2 flex-shrink-0 rounded-full"
                    style={{ background: sportColorVar[s.sport] }}
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <div className="lab-mono text-[9px] uppercase tracking-[0.14em] text-(--lab-faint)">
                      {s.slot} · {sportLabel[s.sport]}
                    </div>
                    <p className="mt-0.5 text-[13px] leading-snug text-(--lab-text)">{s.title}</p>
                    {(s.pace || s.km) && (
                      <p className="lab-mono mt-0.5 text-[10px] text-(--lab-muted)">
                        {[s.km ? `${s.km} km` : null, s.pace].filter(Boolean).join("  ·  ")}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mb-5 text-[13px] text-(--lab-muted)">Jour hors plan — saisie libre.</p>
        )}

        <div className="grid grid-cols-2 gap-3">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label
                htmlFor={`lab-${f.key}`}
                className="lab-mono block text-[9px] uppercase tracking-[0.14em] text-(--lab-muted)"
              >
                {f.label} <span className="text-(--lab-faint)">({f.unit})</span>
              </label>
              <input
                id={`lab-${f.key}`}
                type="number"
                inputMode="decimal"
                step={f.step}
                min={f.min}
                max={f.max}
                value={val(f.key)}
                onChange={(e) => onPatch(date, { [f.key]: num(e.target.value) } as Partial<DayLog>)}
                className="lab-inset lab-mono mt-1.5 w-full px-3 py-2 text-[13px] text-(--lab-text) outline-none transition-colors focus:border-(--lab-signal-line)"
              />
            </div>
          ))}
        </div>

        <div className="mt-4">
          <label className="lab-mono block text-[9px] uppercase tracking-[0.14em] text-(--lab-muted)">
            RPE de séance
          </label>
          <div className="mt-2 grid grid-cols-10 gap-1">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
              const on = entry?.rpe === n;
              return (
                <button
                  key={n}
                  onClick={() => onPatch(date, { rpe: on ? undefined : n })}
                  aria-pressed={on}
                  className="lab-inset lab-mono rounded-md py-1.5 text-[10px] font-semibold transition-colors"
                  style={
                    on
                      ? { background: "var(--lab-signal)", color: "var(--lab-void)", borderColor: "var(--lab-signal)" }
                      : { color: "var(--lab-muted)" }
                  }
                >
                  {n}
                </button>
              );
            })}
          </div>
        </div>

        <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/3">
          <input
            type="checkbox"
            className="lab-check"
            checked={entry?.done === true}
            onChange={(e) => onPatch(date, { done: e.target.checked })}
          />
          <span className="text-[13px]">Séance réalisée comme prévue</span>
        </label>

        <div className="mt-4">
          <label htmlFor="lab-notes" className="lab-mono block text-[9px] uppercase tracking-[0.14em] text-(--lab-muted)">
            Notes
          </label>
          <textarea
            id="lab-notes"
            rows={2}
            value={entry?.notes ?? ""}
            onChange={(e) => onPatch(date, { notes: e.target.value })}
            placeholder="Sensations, gêne, météo, matériel…"
            className="lab-inset mt-1.5 w-full resize-y px-3 py-2 text-[13px] text-(--lab-text) outline-none transition-colors placeholder:text-(--lab-faint) focus:border-(--lab-signal-line)"
          />
        </div>
      </div>
    </Panel>
  );
}
