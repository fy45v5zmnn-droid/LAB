"use client";

import { useMemo, useState } from "react";
import { DotField } from "./dot-field";
import { Navbar } from "./navbar";
import { TrainingCalendar } from "./calendar";
import { Protocol } from "./protocol";
import { DayEntry } from "./day-entry";
import { LinePlot, BarPlot } from "./charts";
import { Meter, Panel, Readout, Tag } from "./ui";
import { useLabLog } from "./store";
import { useToday } from "@/components/loadlog/use-today";
import {
  athlete,
  ctlTrajectory,
  dayByDate,
  dayTss,
  daysToRace,
  paceZones,
  race,
  resolveDay,
  shortDate,
  sportColorVar,
  weeks,
} from "@/lib/loadlog/plan";

const RUN = "var(--lab-run)";
const BIKE = "var(--lab-bike)";
const SIGNAL = "var(--lab-signal)";

/** Rolling mean of the last `n` values that exist. */
function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function LabDashboard() {
  const today = useToday();
  const { log, sorted, hydrated, patch, toggleProtocol, clear } = useLabLog();
  const [selected, setSelected] = useState<string | null>(null);
  const date = selected ?? today;

  const current = resolveDay(today);
  const countdown = daysToRace(today);

  /* --- readiness ---------------------------------------------------------- */

  const entry = log[date];
  const baseline = useMemo(() => {
    const upto = sorted.filter((d) => d.date < today);
    return {
      hrv: mean(upto.filter((d) => d.hrv != null).slice(-7).map((d) => d.hrv as number)),
      rhr: mean(upto.filter((d) => d.rhr != null).slice(-7).map((d) => d.rhr as number)),
      sleep: mean(upto.filter((d) => d.sleep != null).slice(-7).map((d) => d.sleep as number)),
    };
  }, [sorted, today]);

  const delta = (v: number | undefined, base: number | null, unit: string, invert = false) => {
    if (v == null || base == null) return undefined;
    const d = Math.round((v - base) * 10) / 10;
    if (d === 0) return "au niveau de la base 7j";
    const good = invert ? d < 0 : d > 0;
    return (
      <span style={{ color: good ? "var(--lab-good)" : "var(--lab-warn)" }}>
        {d > 0 ? "+" : ""}
        {d}
        {unit} vs base 7j
      </span>
    );
  };

  /* --- the plan's own red flags ------------------------------------------- */

  const flags = useMemo(() => {
    const out: string[] = [];
    const last2 = sorted.filter((d) => d.rhr != null).slice(-2);
    if (last2.length === 2 && last2.every((d) => (d.rhr as number) > 50)) {
      out.push("FC repos > 50 sur 2 matins consécutifs");
    }
    const last3 = sorted.filter((d) => d.hrv != null).slice(-3);
    // Hoisted so the narrowing survives into the callback.
    const hrvBase = baseline.hrv;
    if (last3.length === 3 && hrvBase != null && last3.every((d) => (d.hrv as number) < hrvBase)) {
      out.push("HRV sous la baseline 7j depuis 3 jours");
    }
    const rpe3 = sorted.filter((d) => d.rpe != null).slice(-3);
    if (rpe3.length === 3 && rpe3.every((d) => (d.rpe as number) >= 8)) {
      out.push("RPE ≥ 8 sur 3 séances consécutives");
    }
    return out;
  }, [sorted, baseline.hrv]);

  /* --- charts ------------------------------------------------------------- */

  const trajectory = useMemo(
    () => [
      {
        name: "Fitness (CTL)",
        color: SIGNAL,
        points: ctlTrajectory.map((p) => ({ label: shortDate(p.date), value: p.ctl })),
      },
      {
        name: "Fatigue (ATL)",
        color: BIKE,
        points: ctlTrajectory.map((p) => ({ label: shortDate(p.date), value: p.atl })),
      },
    ],
    [],
  );

  const weeklyLoad = useMemo(
    () =>
      weeks.map((w) => {
        const doneTss = w.days.reduce((n, d) => n + (log[d.date]?.done ? dayTss(d) : 0), 0);
        return { label: w.id, value: doneTss, ghost: w.targets.tss };
      }),
    [log],
  );

  const weekDays = current.week.days;
  const weekPlanned = weekDays.reduce((n, d) => n + dayTss(d), 0);
  const weekDone = weekDays.reduce((n, d) => n + (log[d.date]?.done ? dayTss(d) : 0), 0);

  /* --- 14-day readiness --------------------------------------------------- */

  const readinessSeries = useMemo(() => {
    const days: string[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.parse(`${today}T00:00:00Z`) - i * 86_400_000);
      days.push(d.toISOString().slice(0, 10));
    }
    const hrvPts = days.map((d) => ({ label: shortDate(d), value: log[d]?.hrv ?? 0 }));
    const hasData = hrvPts.some((p) => p.value > 0);
    return hasData ? [{ name: "HRV", color: SIGNAL, points: hrvPts }] : null;
  }, [log, today]);

  const totalKm = useMemo(
    () => weeks.reduce((n, w) => n + w.targets.runKm, 0),
    [],
  );
  const totalBikeKm = useMemo(() => weeks.reduce((n, w) => n + w.targets.bikeKm, 0), []);

  return (
    <div className="lab relative min-h-screen">
      <DotField />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Navbar raceIn={countdown} live={`${race.name} · ${shortDate(race.date)}`} />

        {/* ---- headline ---- */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="lab-mono text-[10px] uppercase tracking-[0.2em] text-(--lab-signal)">
              Laboratoire d&apos;entraînement
            </div>
            <h1 className="mt-2 text-[clamp(26px,4.4vw,38px)] font-semibold leading-none tracking-tight">
              {athlete.name}
            </h1>
            <p className="lab-mono mt-2.5 text-[11px] text-(--lab-muted)">
              VO₂max {athlete.vo2max} · VMA {athlete.vma} · FC max {athlete.hrMax} · seuil {athlete.hrThreshold}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Tag tone={RUN}>{totalKm} km course</Tag>
            <Tag tone={BIKE}>{totalBikeKm} km vélo</Tag>
            <Tag tone={SIGNAL}>objectif {race.goalA.time}</Tag>
          </div>
        </div>

        {/* ---- readiness row ---- */}
        <Panel id="readiness" title="Readiness" meta={hydrated ? shortDate(date) : "chargement…"}>
          <div className="grid grid-cols-2 gap-y-6 px-5 py-5 sm:grid-cols-4">
            <Readout
              label="HRV"
              value={entry?.hrv ?? "—"}
              unit="ms"
              tone={entry?.hrv ? SIGNAL : undefined}
              delta={delta(entry?.hrv, baseline.hrv, " ms")}
            />
            <Readout
              label="FC repos"
              value={entry?.rhr ?? "—"}
              unit="bpm"
              delta={delta(entry?.rhr, baseline.rhr, " bpm", true)}
            />
            <Readout
              label="Sommeil"
              value={entry?.sleep ?? "—"}
              unit="h"
              delta={delta(entry?.sleep, baseline.sleep, " h")}
            />
            <Readout label="Poids" value={entry?.weight ?? "—"} unit="kg" />
          </div>

          {flags.length > 0 && (
            <div className="border-t border-(--lab-line-soft) px-5 py-4">
              <div className="lab-mono mb-2.5 text-[9px] uppercase tracking-[0.16em] text-(--lab-bad)">
                Feux rouges actifs — {flags.length}/4
              </div>
              <ul className="flex flex-col gap-1.5">
                {flags.map((f) => (
                  <li key={f} className="text-[12.5px] leading-relaxed text-(--lab-dim)">
                    · {f}
                  </li>
                ))}
              </ul>
              {flags.length >= 2 && (
                <p
                  className="mt-3 rounded-lg px-3 py-2 text-[12px] font-medium"
                  style={{ background: "rgba(230,103,103,0.1)", border: "1px solid rgba(230,103,103,0.32)", color: "#f0a9a9" }}
                >
                  Règle du plan : 2 feux rouges sur 4 → la séance qualité de la semaine est annulée.
                </p>
              )}
            </div>
          )}
        </Panel>

        {/* ---- entry + protocol ---- */}
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <DayEntry date={date} log={log} onPatch={patch} />
          <Protocol date={date} log={log} onToggle={toggleProtocol} />
        </div>

        {/* ---- load ---- */}
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Panel id="load" title="Trajectoire de forme" meta="CTL / ATL prévus" delay={60}>
            <div className="px-5 py-5">
              <LinePlot series={trajectory} />
            </div>
          </Panel>

          <Panel title="Charge par bloc" meta={`${weekDone} / ${weekPlanned} TSS cette semaine`} delay={100}>
            <div className="px-5 py-5">
              <BarPlot data={weeklyLoad} color={SIGNAL} />
              <div className="mt-4 flex gap-4 border-t border-(--lab-line-soft) pt-3.5">
                <span className="lab-mono flex items-center gap-1.5 text-[9.5px] text-(--lab-muted)">
                  <i className="size-2 rounded-[2px]" style={{ background: "rgba(255,255,255,0.10)" }} /> prévu
                </span>
                <span className="lab-mono flex items-center gap-1.5 text-[9.5px] text-(--lab-muted)">
                  <i className="size-2 rounded-[2px]" style={{ background: SIGNAL }} /> validé
                </span>
              </div>
            </div>
          </Panel>
        </div>

        {/* ---- readiness trend ---- */}
        {readinessSeries && (
          <div className="mt-4">
            <Panel title="HRV · 14 jours" meta="saisie manuelle" delay={60}>
              <div className="px-5 py-5">
                <LinePlot series={readinessSeries} yMin={0} />
              </div>
            </Panel>
          </div>
        )}

        {/* ---- calendar + zones ---- */}
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <TrainingCalendar today={today} log={log} selected={date} onSelect={setSelected} />

          <div className="flex flex-col gap-4">
            <Panel title="Zones d'allure" meta={`FC max ${athlete.hrMax}`} delay={160}>
              <div className="flex flex-col gap-3 px-5 py-5">
                {/* Bar length is the zone's rung on the intensity ladder — the
                    zones are ordered easy to hard, so this reads as a ramp
                    rather than a set of identical full bars. */}
                {paceZones.map((z, i) => (
                  <Meter
                    key={z.id}
                    label={z.label.replace(/\s*\(.*\)/, "")}
                    value={i + 1}
                    max={paceZones.length}
                    color={z.color}
                    right={z.pace}
                  />
                ))}
                <p className="lab-mono mt-1 border-t border-(--lab-line-soft) pt-3 text-[9.5px] leading-relaxed text-(--lab-faint)">
                  Longueur = intensité relative · allure en min/km
                </p>
              </div>
            </Panel>

            <Panel title="Cette semaine" meta={current.week.id} delay={200}>
              <div className="px-5 py-5">
                <div className="grid grid-cols-2 gap-y-5">
                  <Readout label="Course" value={current.week.targets.runKm} unit="km" tone={RUN} />
                  <Readout label="Vélo" value={current.week.targets.bikeKm} unit="km" tone={BIKE} />
                  <Readout label="Charge" value={current.week.targets.tss} unit="TSS" />
                  <Readout label="Volume" value={current.week.targets.hours} unit="h" />
                </div>
                <p className="mt-5 border-t border-(--lab-line-soft) pt-3.5 text-[12.5px] leading-relaxed text-(--lab-muted)">
                  {current.week.focus}
                </p>
              </div>
            </Panel>
          </div>
        </div>

        {/* ---- log table ---- */}
        <div className="mt-4">
          <Panel title="Journal" meta={`${sorted.length} jours saisis`} delay={60}>
            {sorted.length === 0 ? (
              <p className="px-5 py-8 text-center text-[13px] text-(--lab-muted)">
                Rien encore. Saisis une journée pour démarrer le journal.
              </p>
            ) : (
              <>
                <div className="lab-scroll max-h-[320px] overflow-y-auto">
                  <table className="w-full border-collapse">
                    <thead className="sticky top-0 bg-[#0a0c10]">
                      <tr>
                        {["Date", "HRV", "FC", "Sommeil", "RPE", "Séance"].map((h, i) => (
                          <th
                            key={h}
                            className={`lab-mono border-b border-(--lab-line-soft) px-4 py-2.5 text-[9px] font-medium uppercase tracking-[0.14em] text-(--lab-faint) ${
                              i === 0 || i === 5 ? "text-left" : "text-right"
                            }`}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[...sorted].reverse().map((d) => {
                        const plannedDay = dayByDate.get(d.date);
                        const sport = plannedDay?.day.sessions[0]?.sport;
                        return (
                          <tr key={d.date} className="transition-colors hover:bg-white/3">
                            <td className="lab-mono border-b border-(--lab-line-soft) px-4 py-2.5 text-left text-[11.5px] text-(--lab-dim)">
                              {shortDate(d.date)}
                            </td>
                            <td className="lab-mono border-b border-(--lab-line-soft) px-4 py-2.5 text-right text-[11.5px]">
                              {d.hrv ?? "—"}
                            </td>
                            <td className="lab-mono border-b border-(--lab-line-soft) px-4 py-2.5 text-right text-[11.5px]">
                              {d.rhr ?? "—"}
                            </td>
                            <td className="lab-mono border-b border-(--lab-line-soft) px-4 py-2.5 text-right text-[11.5px]">
                              {d.sleep ?? "—"}
                            </td>
                            <td className="lab-mono border-b border-(--lab-line-soft) px-4 py-2.5 text-right text-[11.5px]">
                              {d.rpe ?? "—"}
                            </td>
                            <td className="border-b border-(--lab-line-soft) px-4 py-2.5 text-left">
                              <span className="flex items-center gap-2">
                                {sport && (
                                  <i className="size-1.5 rounded-full" style={{ background: sportColorVar[sport] }} />
                                )}
                                <span
                                  className="lab-mono text-[11px]"
                                  style={{ color: d.done ? "var(--lab-good)" : "var(--lab-faint)" }}
                                >
                                  {d.done ? "validée" : "—"}
                                </span>
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="flex justify-end border-t border-(--lab-line-soft) px-5 py-3">
                  <button
                    onClick={() => {
                      if (confirm("Effacer tout le journal ?")) clear();
                    }}
                    className="lab-mono rounded-full border border-(--lab-line) px-3.5 py-1.5 text-[10px] uppercase tracking-[0.12em] text-(--lab-muted) transition-colors hover:border-(--lab-line-hot) hover:text-(--lab-dim)"
                  >
                    Effacer le journal
                  </button>
                </div>
              </>
            )}
          </Panel>
        </div>

        <footer className="lab-mono mt-8 text-center text-[10px] text-(--lab-faint)">
          Saisie locale, stockée dans ce navigateur uniquement
        </footer>
      </div>
    </div>
  );
}
