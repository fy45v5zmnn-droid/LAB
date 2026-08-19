import type { CSSProperties, ReactNode } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { GlassCard } from "@/components/lab/ui/glass-card";
import { Sparkline } from "@/components/lab/ui/sparkline";
import { InfoTooltip } from "@/components/lab/ui/info-tooltip";
import type { MetricInfo } from "@/lib/lab/metrics";
import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: ReactNode;
  unit?: string;
  accent?: string;
  delta?: { value: string; goodDirection: "up" | "down"; direction: "up" | "down" };
  trend?: number[];
  info?: MetricInfo;
  footnote?: string;
  className?: string;
}

export function StatTile({ label, value, unit, accent = "var(--lab-teal)", delta, trend, info, footnote, className }: StatTileProps) {
  const style = { "--card-accent": accent } as CSSProperties & Record<string, string>;
  const deltaGood = delta ? delta.direction === delta.goodDirection : null;

  return (
    <GlassCard accent={accent} className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-(--lab-muted)">{label}</span>
        {info && <InfoTooltip info={info} />}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="flex items-baseline gap-1.5">
          <span className="lab-display lab-mono text-3xl font-semibold text-(--lab-ink)">{value}</span>
          {unit && <span className="text-sm text-(--lab-muted)">{unit}</span>}
        </div>
        {trend && trend.length >= 2 && <Sparkline values={trend} accent={accent} />}
      </div>
      {(delta || footnote) && (
        <div className="flex items-center gap-2 text-xs" style={style}>
          {delta && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium",
                deltaGood ? "bg-(--lab-good)/15 text-(--lab-good)" : "bg-(--lab-critical)/15 text-(--lab-critical)",
              )}
            >
              {delta.direction === "up" ? <ArrowUp className="h-3 w-3" aria-hidden /> : <ArrowDown className="h-3 w-3" aria-hidden />}
              {delta.value}
            </span>
          )}
          {footnote && <span className="text-(--lab-muted)">{footnote}</span>}
        </div>
      )}
    </GlassCard>
  );
}
