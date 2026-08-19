"use client";

import { motion, useReducedMotion } from "motion/react";
import { Reveal } from "@/components/cadence/reveal";
import { dailyMetrics } from "@/lib/cadence/data";

function HrvPreview() {
  const reduce = useReducedMotion();
  const values = dailyMetrics.map((d) => d.hrv);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const w = 440;
  const h = 160;
  const pad = 16;
  const pts = values.map((v, i) => {
    const x = pad + (i * (w - 2 * pad)) / (values.length - 1);
    const y = h - pad - ((v - min) / range) * (h - 2 * pad);
    return [x, y] as const;
  });
  const path = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const area = path + ` L${pts[pts.length - 1][0]},${h} L${pts[0][0]},${h} Z`;
  const dipIndex = values.indexOf(Math.min(...values));
  const dip = pts[dipIndex];

  return (
    <div className="cad-glass rounded-3xl p-6">
      <div className="flex items-baseline justify-between">
        <span className="cad-mono text-[11px] uppercase tracking-wide text-(--cad-muted)">
          HRV, last 14 days
        </span>
        <span className="cad-mono cad-tabular text-sm text-(--cad-text-dim)">
          {values[values.length - 1]}ms today
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-4 w-full" preserveAspectRatio="none">
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={pad} x2={w - pad} y1={pad + f * (h - 2 * pad)} y2={pad + f * (h - 2 * pad)} stroke="var(--cad-line)" strokeWidth={1} />
        ))}
        <path d={area} fill="var(--cad-seq-400)" opacity={0.1} />
        <motion.path
          d={path}
          fill="none"
          stroke="var(--cad-seq-400)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
        <circle cx={dip[0]} cy={dip[1]} r={4} fill="var(--cad-critical)" stroke="var(--cad-panel)" strokeWidth={2} />
        <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={4} fill="var(--cad-seq-400)" stroke="var(--cad-panel)" strokeWidth={2} />
      </svg>
      <div className="mt-1 flex items-center gap-1.5 text-xs text-(--cad-muted)">
        <span className="size-1.5 rounded-full bg-(--cad-critical)" />
        Aug 13 dip flagged, load eased back the next two days.
      </div>
    </div>
  );
}

export function InsightSplit() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20 md:py-28">
      <div className="grid items-center gap-12 md:grid-cols-2">
        <Reveal>
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            See the dip before the workout tells you.
          </h2>
          <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-(--cad-muted)">
            A single low HRV morning is noise. Two in a row, next to a rising resting heart
            rate, is a pattern worth easing off for. Cadence surfaces that shift instead of
            burying it in a daily number.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <HrvPreview />
        </Reveal>
      </div>
    </section>
  );
}
