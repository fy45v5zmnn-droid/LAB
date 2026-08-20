"use client";

import { useEffect, useState } from "react";
import { athlete, ctlTrajectory, kpiRings, paceZones, race, shortDate } from "@/lib/loadlog/plan";
import { Chip, Glass, PageHead, SectionHead, Stat } from "./ui";
import { EditableValue } from "./editable-value";

const CTL_COLOR = "#3987e5";
const ATL_COLOR = "#d95926";

/* ------------------------------------------------------------------
   Fitness / fatigue trajectory
   ------------------------------------------------------------------ */

function TrajectoryChart() {
  const [drawn, setDrawn] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setDrawn(true)));
    return () => cancelAnimationFrame(r);
  }, []);

  const pts = ctlTrajectory;
  const all = pts.flatMap((p) => [p.ctl, p.atl]);
  const min = Math.floor((Math.min(...all) - 8) / 10) * 10;
  const max = Math.ceil((Math.max(...all) + 8) / 10) * 10;
  const W = 100, H = 52, padX = 3, padY = 4;

  const xy = (i: number, v: number) => {
    const x = padX + (i * (W - 2 * padX)) / (pts.length - 1);
    const y = H - padY - ((v - min) / (max - min)) * (H - 2 * padY);
    return [x, y] as const;
  };
  const pathFor = (key: "ctl" | "atl") =>
    pts.map((p, i) => {
      const [x, y] = xy(i, p[key]);
      return (i === 0 ? "M" : "L") + x.toFixed(2) + "," + y.toFixed(2);
    }).join(" ");

  const gridVals = [min, Math.round((min + max) / 2), max];
  const active = hover ?? pts.length - 1;
  const a = pts[active];

  return (
    <Glass className="p-4" radius="md">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex gap-3.5">
          <span className="ll-mono flex items-center gap-1.5 text-[10px] text-(--ll-muted)">
            <i className="h-0.5 w-3 rounded-full" style={{ background: CTL_COLOR }} /> Fitness (CTL)
          </span>
          <span className="ll-mono flex items-center gap-1.5 text-[10px] text-(--ll-muted)">
            <i className="h-0.5 w-3 rounded-full" style={{ background: ATL_COLOR }} /> Fatigue (ATL)
          </span>
        </div>
        <span className="ll-mono text-[10px] text-(--ll-text-dim)">
          {shortDate(a.date)} · CTL {a.ctl} · ATL {a.atl}
        </span>
      </div>

      <div className="relative" onMouseLeave={() => setHover(null)}>
        {/* The series are revealed by wiping the container, not by a stroke
            dash: `non-scaling-stroke` makes dash lengths screen-relative, so a
            dash-based draw-in breaks up into gaps on a stretched viewBox. */}
        <div
          style={{
            clipPath: drawn ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
            transition: "clip-path 1.4s cubic-bezier(.22,.9,.32,1)",
          }}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: "100%", height: 150, overflow: "visible" }}>
            {gridVals.map((v) => {
              const [, y] = xy(0, v);
              return <line key={v} x1={0} y1={y} x2={W} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth={0.3} />;
            })}

            {(["ctl", "atl"] as const).map((key) => (
              <path
                key={key}
                d={pathFor(key)}
                fill="none"
                stroke={key === "ctl" ? CTL_COLOR : ATL_COLOR}
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}

            {hover != null && (
              <line
                x1={xy(hover, min)[0]}
                y1={padY}
                x2={xy(hover, min)[0]}
                y2={H - padY}
                stroke="rgba(255,255,255,0.22)"
                strokeWidth={0.4}
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>

          {/* Markers in HTML — preserveAspectRatio="none" would squash <circle>. */}
          <div className="pointer-events-none absolute inset-0">
            {(["ctl", "atl"] as const).map((key) =>
              pts.map((p, i) => {
                const [x, y] = xy(i, p[key]);
                const on = hover === i;
                const size = on ? 9 : 5;
                return (
                  <span
                    key={`${key}-${i}`}
                    className="absolute rounded-full"
                    style={{
                      left: `${(x / W) * 100}%`,
                      top: `${(y / H) * 100}%`,
                      width: size,
                      height: size,
                      marginLeft: -size / 2,
                      marginTop: -size / 2,
                      background: key === "ctl" ? CTL_COLOR : ATL_COLOR,
                      boxShadow: on ? "0 0 0 2px #07080b" : "none",
                      transition: "width .15s ease, height .15s ease, margin .15s ease",
                    }}
                  />
                );
              }),
            )}
          </div>
        </div>

        <div className="absolute inset-0 flex">
          {pts.map((p, i) => (
            <button
              key={i}
              className="flex-1"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              aria-label={`${shortDate(p.date)} · CTL ${p.ctl} · ATL ${p.atl} · TSB ${p.tsb}`}
            />
          ))}
        </div>
      </div>

      <div className="ll-mono mt-2 flex justify-between text-[9px] text-(--ll-faint)">
        <span>{shortDate(pts[0].date)}</span>
        <span>{shortDate(pts[pts.length - 1].date)}</span>
      </div>
    </Glass>
  );
}

/* ------------------------------------------------------------------
   Form (TSB) — diverging around zero
   ------------------------------------------------------------------ */

function FormChart() {
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setGrown(true)));
    return () => cancelAnimationFrame(r);
  }, []);

  const pts = ctlTrajectory;
  const span = Math.max(...pts.map((p) => Math.abs(p.tsb)), 10);

  return (
    <Glass className="p-4" radius="md">
      <div className="mb-3 flex items-baseline justify-between">
        <span className="ll-mono text-[9.5px] uppercase tracking-[0.14em] text-(--ll-faint)">Forme (TSB)</span>
        <span className="ll-mono text-[10px] text-(--ll-muted)">cible jour J · {race.targetOnRaceDay.tsb}</span>
      </div>

      <div className="relative flex h-[104px] items-center gap-1">
        {/* zero line */}
        <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
        {pts.map((p, i) => {
          const pct = (Math.abs(p.tsb) / span) * 50;
          const positive = p.tsb >= 0;
          const color = p.tsb >= 20 ? "var(--ll-good)" : p.tsb >= 0 ? "#3987e5" : "var(--ll-warn)";
          return (
            <div key={i} className="relative flex h-full flex-1 flex-col justify-center" title={`${shortDate(p.date)} · TSB ${p.tsb}`}>
              <span
                className="absolute left-0 w-full rounded-[2px]"
                style={{
                  height: grown ? `${pct}%` : "0%",
                  background: color,
                  [positive ? "bottom" : "top"]: "50%",
                  transition: `height .8s cubic-bezier(.22,.9,.32,1) ${i * 45}ms`,
                }}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex gap-1">
        {pts.map((p, i) => (
          <span key={i} className="ll-mono flex-1 text-center text-[8.5px] text-(--ll-faint)">
            {p.tsb > 0 ? `+${p.tsb}` : p.tsb}
          </span>
        ))}
      </div>
    </Glass>
  );
}

/* ------------------------------------------------------------------
   Page
   ------------------------------------------------------------------ */

export function ChargePage() {
  const start = athlete.startState;

  return (
    <section>
      <PageHead
        eyebrow="Charge & forme"
        title="Où en est le moteur"
        lead="La trajectoire prévue de fitness, fatigue et forme jusqu'au jour J — et les repères physiologiques sur lesquels le plan est calé."
      />

      <div className="mb-7">
        <SectionHead title="Trajectoire prévue" note="CTL / ATL" />
        <TrajectoryChart />
      </div>

      <div className="mb-7">
        <SectionHead title="Forme" note="TSB par semaine" />
        <FormChart />
      </div>

      <div className="mb-7">
        <SectionHead title="État de départ" note={shortDate(ctlTrajectory[0].date)} />
        <Glass className="p-5">
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
            <Stat value={<EditableValue storageKey="start.ctl" defaultValue={String(start.ctl)} />} label="CTL" tone={CTL_COLOR} />
            <Stat value={<EditableValue storageKey="start.atl" defaultValue={String(start.atl)} />} label="ATL" tone={ATL_COLOR} />
            <Stat value={<EditableValue storageKey="start.run" defaultValue={String(start.runKmPerWeek)} />} unit="km/sem" label="Course" tone="var(--ll-run)" />
            <Stat value={<EditableValue storageKey="start.bike" defaultValue={String(start.bikeKmPerWeek)} />} unit="km/sem" label="Vélo" tone="var(--ll-bike)" />
          </div>
          <div className="mt-5 flex flex-wrap gap-2 border-t border-(--ll-line-soft) pt-4">
            <Chip>{start.weeklyHours} h / semaine</Chip>
            <Chip>{start.sleepAvgHours} h de sommeil</Chip>
            <Chip>VO₂max {athlete.vo2max}</Chip>
            <Chip>VMA {athlete.vma}</Chip>
          </div>
        </Glass>
      </div>

      <div className="mb-7">
        <SectionHead title="Zones d'allure" note={`FC max ${athlete.hrMax} · seuil ${athlete.hrThreshold}`} />
        <Glass className="overflow-hidden p-1.5">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {["Zone", "Allure /km", "FC"].map((h, i) => (
                  <th
                    key={h}
                    className={`ll-mono border-b border-(--ll-line-soft) px-3 py-2.5 text-[9px] font-medium uppercase tracking-[0.14em] text-(--ll-faint) ${
                      i === 0 ? "text-left" : "text-right"
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paceZones.map((z) => (
                <tr key={z.id}>
                  <td className="border-b border-(--ll-line-soft) px-3 py-2.5">
                    <span className="flex items-center gap-2.5">
                      <i className="h-2.5 w-2.5 flex-shrink-0 rounded-[3px]" style={{ background: z.color }} />
                      <span className="text-[12.5px] font-medium text-(--ll-text)">{z.label}</span>
                    </span>
                  </td>
                  <td className="ll-mono border-b border-(--ll-line-soft) px-3 py-2.5 text-right text-[12px] text-(--ll-text-dim)">
                    {z.pace}
                  </td>
                  <td className="ll-mono border-b border-(--ll-line-soft) px-3 py-2.5 text-right text-[12px] text-(--ll-muted)">
                    {z.hr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Glass>
      </div>

      <div>
        <SectionHead title="Indicateurs suivis" note="cibles quotidiennes" />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {kpiRings.map((k) => (
            <Glass key={k.id} className="p-4" radius="md">
              <div className="flex items-center gap-2">
                <i className="h-2 w-2 rounded-full" style={{ background: k.color }} />
                <span className="text-[12px] font-medium text-(--ll-text)">{k.label}</span>
              </div>
              <div className="ll-num mt-2.5 text-[22px] font-semibold leading-none" style={{ color: k.color }}>
                {k.target}
              </div>
              <div className="ll-mono mt-1.5 text-[9.5px] text-(--ll-faint)">{k.unit}</div>
            </Glass>
          ))}
        </div>
      </div>
    </section>
  );
}
