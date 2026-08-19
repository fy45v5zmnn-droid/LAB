"use client";

import { motion, useReducedMotion } from "motion/react";
import { sportSplit, sportMeta } from "@/lib/cadence/data";

function fmtHours(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function SportSplitChart() {
  const reduce = useReducedMotion();
  const max = Math.max(...sportSplit.map((s) => s.minutes));

  return (
    <div className="cad-glass rounded-2xl p-5">
      <div className="flex items-baseline justify-between">
        <span className="cad-mono text-[11px] uppercase tracking-wide text-(--cad-muted)">
          Training split, last 30 days
        </span>
      </div>
      <div className="mt-5 flex flex-col gap-4">
        {sportSplit.map((s, i) => {
          const meta = sportMeta[s.sport];
          const pct = (s.minutes / max) * 100;
          return (
            <div key={s.sport}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-(--cad-text-dim)">
                  <span className="size-2 rounded-full" style={{ background: meta.color }} />
                  {meta.label}
                </span>
                <span className="cad-mono cad-tabular text-(--cad-muted)">{fmtHours(s.minutes)}</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-(--cad-panel-2)">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: meta.color }}
                  initial={reduce ? { width: `${pct}%` } : { width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
