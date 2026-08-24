"use client";

import type { ReactNode } from "react";

/** The dot-grid glass panel every surface in the lab is built from. */
export function Panel({
  children,
  className = "",
  delay = 0,
  title,
  meta,
  id,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  title?: string;
  meta?: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      data-anim
      className={`lab-panel ${className}`}
      style={{ animation: "lab-in .5s cubic-bezier(.22,.9,.32,1) both", animationDelay: `${delay}ms` }}
    >
      {(title || meta) && (
        <header className="flex items-baseline justify-between gap-3 border-b border-(--lab-line-soft) px-5 py-3.5">
          {title && (
            <h2 className="lab-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-(--lab-dim)">
              {title}
            </h2>
          )}
          {meta && <span className="lab-mono text-[10px] text-(--lab-faint)">{meta}</span>}
        </header>
      )}
      {children}
    </section>
  );
}

/** Big figure + caption. `tone` colours the number only. */
export function Readout({
  value,
  unit,
  label,
  tone,
  delta,
}: {
  value: ReactNode;
  unit?: string;
  label: string;
  tone?: string;
  delta?: ReactNode;
}) {
  return (
    <div>
      <div className="lab-mono text-[9px] uppercase tracking-[0.16em] text-(--lab-muted)">{label}</div>
      <div className="lab-num mt-2 flex items-baseline gap-1 leading-none">
        <span className="text-[26px] font-semibold" style={tone ? { color: tone } : undefined}>
          {value}
        </span>
        {unit && <span className="lab-mono text-[10px] font-normal text-(--lab-muted)">{unit}</span>}
      </div>
      {delta && <div className="lab-mono mt-1.5 text-[10px] text-(--lab-faint)">{delta}</div>}
    </div>
  );
}

export function Tag({ children, tone }: { children: ReactNode; tone?: string }) {
  return (
    <span
      className="lab-mono inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9.5px] uppercase tracking-[0.12em]"
      style={
        tone
          ? { color: tone, border: `1px solid ${tone}55`, background: `${tone}14` }
          : { color: "var(--lab-muted)", border: "1px solid var(--lab-line)" }
      }
    >
      {children}
    </span>
  );
}

/** Horizontal meter — used for zone distribution and weekly progress. */
export function Meter({
  value,
  max,
  color,
  label,
  right,
}: {
  value: number;
  max: number;
  color: string;
  label: string;
  right?: ReactNode;
}) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="lab-mono w-16 flex-shrink-0 text-[10px] text-(--lab-muted)">{label}</span>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/6">
        <span
          className="block h-full rounded-full"
          style={{ width: `${pct}%`, background: color, transition: "width .8s cubic-bezier(.22,.9,.32,1)" }}
        />
      </span>
      {right && <span className="lab-mono w-14 flex-shrink-0 text-right text-[10px] text-(--lab-dim)">{right}</span>}
    </div>
  );
}
