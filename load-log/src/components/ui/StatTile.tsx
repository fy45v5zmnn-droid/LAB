import type { ReactNode } from "react";
import { GlassCard } from "./GlassCard";

interface StatTileProps {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: ReactNode;
  /** Small leading glyph, tinted with the accent gradient. */
  icon?: ReactNode;
  delay?: number;
}

export function StatTile({ label, value, unit, hint, icon, delay = 0 }: StatTileProps) {
  const empty = value === null || value === undefined || value === "—";
  return (
    <GlassCard interactive delay={delay} className="p-4">
      <div className="flex items-center gap-2">
        {icon && <span className="grad-text">{icon}</span>}
        <span className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted">{label}</span>
      </div>
      <div className="stat-figure mt-2.5 flex items-baseline gap-1">
        <span className={`text-2xl font-semibold tracking-tight ${empty ? "text-ink-faint" : "text-ink"}`}>
          {empty ? "—" : value}
        </span>
        {!empty && unit && <span className="text-xs font-medium text-ink-muted">{unit}</span>}
      </div>
      {hint && <div className="mt-1.5 text-[11px] text-ink-muted">{hint}</div>}
    </GlassCard>
  );
}
