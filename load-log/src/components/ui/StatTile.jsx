import { GlassCard } from "./GlassCard";
import { cn } from "../../lib/cn";

/**
 * Compact figure card: label, value, optional unit, delta and footnote.
 * The value scales slightly on hover via .stat-figure / .group\/stat.
 */
export function StatTile({ label, value, unit, accent, delta, foot, icon, className, ...rest }) {
  const hasValue = value !== null && value !== undefined && value !== "";
  return (
    <GlassCard small lift className={cn("group/stat flex flex-col gap-3", className)} {...rest}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          {label}
        </span>
        {icon && (
          <span
            className="grid size-7 shrink-0 place-items-center rounded-lg"
            style={{
              background: accent
                ? `color-mix(in oklab, ${accent} 14%, transparent)`
                : "rgba(20,22,31,0.05)",
              color: accent || "var(--color-ink-muted)",
            }}
          >
            {icon}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-1.5">
        <span
          className={cn(
            "stat-figure text-3xl font-bold tracking-tight tnum",
            hasValue ? "text-ink" : "text-ink-faint",
          )}
        >
          {hasValue ? value : "—"}
        </span>
        {hasValue && unit && <span className="text-sm text-ink-muted">{unit}</span>}
      </div>

      {(delta || foot) && (
        <div className="flex items-center gap-2 text-xs">
          {delta && (
            <span
              className="rounded-full px-1.5 py-0.5 font-semibold"
              style={{
                background: `color-mix(in oklab, ${delta.good ? "var(--color-good)" : "var(--color-bad)"} 13%, transparent)`,
                color: delta.good ? "var(--color-good)" : "var(--color-bad)",
              }}
            >
              {delta.text}
            </span>
          )}
          {foot && <span className="text-ink-muted">{foot}</span>}
        </div>
      )}
    </GlassCard>
  );
}
