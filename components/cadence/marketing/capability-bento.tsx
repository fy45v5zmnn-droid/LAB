"use client";

import { motion, useReducedMotion } from "motion/react";
import { HeartPulse, Gauge, ListTree } from "lucide-react";
import { Reveal } from "@/components/cadence/reveal";
import { dailyMetrics, sportSplit, sportMeta } from "@/lib/cadence/data";

function RecoverySpark() {
  const reduce = useReducedMotion();
  const values = dailyMetrics.map((d) => d.recovery);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const w = 280;
  const h = 90;
  const pad = 6;
  const pts = values.map((v, i) => {
    const x = pad + (i * (w - 2 * pad)) / (values.length - 1);
    const y = h - pad - ((v - min) / range) * (h - 2 * pad);
    return [x, y] as const;
  });
  const path = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const area = path + ` L${pts[pts.length - 1][0]},${h} L${pts[0][0]},${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-6 w-full" preserveAspectRatio="none">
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
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
      />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={4} fill="var(--cad-seq-400)" stroke="var(--cad-panel)" strokeWidth={2} />
    </svg>
  );
}

function EffortBars() {
  const zones = [22, 41, 68, 90, 55];
  return (
    <div className="mt-6 flex h-16 items-end gap-1.5">
      {zones.map((z, i) => (
        <div key={i} className="flex-1 rounded-t bg-(--cad-accent)" style={{ height: `${z}%`, opacity: 0.35 + i * 0.13 }} />
      ))}
    </div>
  );
}

function SportSplitBar() {
  const total = sportSplit.reduce((s, d) => s + d.minutes, 0);
  return (
    <div className="mt-6">
      <div className="flex h-2.5 w-full overflow-hidden rounded-full">
        {sportSplit.map((s, i) => (
          <div
            key={s.sport}
            style={{
              width: `${(s.minutes / total) * 100}%`,
              background: sportMeta[s.sport].color,
              marginLeft: i === 0 ? 0 : 2,
            }}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-(--cad-muted)">
        {sportSplit.map((s) => (
          <span key={s.sport} className="flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: sportMeta[s.sport].color }} />
            {sportMeta[s.sport].label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function CapabilityBento() {
  return (
    <section id="capabilities" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
      <Reveal className="max-w-xl">
        <div className="cad-mono text-[11px] uppercase tracking-[0.18em] text-(--cad-accent)">
          What Cadence reads
        </div>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          Three signals, one picture.
        </h2>
      </Reveal>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <Reveal delay={0.05} className="md:row-span-2">
          <div className="cad-glass flex h-full flex-col justify-between rounded-3xl p-8">
            <div>
              <HeartPulse className="size-6 text-(--cad-accent)" strokeWidth={1.75} />
              <h3 className="mt-4 text-xl font-semibold">Recovery</h3>
              <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-(--cad-muted)">
                HRV, resting heart rate, and sleep combine into one daily score, so you know
                whether today is a push day or an easy one before you lace up.
              </p>
            </div>
            <RecoverySpark />
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="cad-glass rounded-3xl p-8">
            <Gauge className="size-6 text-(--cad-accent)" strokeWidth={1.75} />
            <h3 className="mt-4 text-xl font-semibold">Effort</h3>
            <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-(--cad-muted)">
              Heart rate zones and max efforts, logged automatically from every session.
            </p>
            <EffortBars />
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="cad-glass rounded-3xl p-8">
            <ListTree className="size-6 text-(--cad-accent)" strokeWidth={1.75} />
            <h3 className="mt-4 text-xl font-semibold">Training log</h3>
            <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-(--cad-muted)">
              Every run, ride, and lift classified by sport, so the split is never a guess.
            </p>
            <SportSplitBar />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
