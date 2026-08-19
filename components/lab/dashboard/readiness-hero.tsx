import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";
import { GlassCard } from "@/components/lab/ui/glass-card";
import { RingProgress } from "@/components/lab/ui/ring-progress";
import { InfoTooltip } from "@/components/lab/ui/info-tooltip";
import { METRIC_INFO, type ReadinessResult } from "@/lib/lab/metrics";

const BAND_LABEL: Record<ReadinessResult["band"], string> = {
  low: "Take it easy today",
  moderate: "Proceed as planned",
  high: "Green light — push it",
};
const BAND_ACCENT: Record<ReadinessResult["band"], string> = {
  low: "var(--lab-critical)",
  moderate: "var(--lab-warning)",
  high: "var(--lab-good)",
};

interface ReadinessHeroProps {
  readiness: ReadinessResult;
  raceName: string;
  daysToRace: number;
  nextSessionTitle?: string;
  nextSessionDetail?: string;
}

export function ReadinessHero({ readiness, raceName, daysToRace, nextSessionTitle, nextSessionDetail }: ReadinessHeroProps) {
  const accent = BAND_ACCENT[readiness.band];

  return (
    <GlassCard accent={accent} glow className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-5">
        <RingProgress
          value={readiness.score}
          accent={accent}
          label={<span className="lab-display lab-mono text-2xl font-bold text-(--lab-ink)">{readiness.score}</span>}
          sublabel={<span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-(--lab-muted)">Readiness</span>}
        />
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="lab-display text-xl font-semibold text-(--lab-ink)">{BAND_LABEL[readiness.band]}</h1>
            <InfoTooltip info={METRIC_INFO.readiness} />
          </div>
          <p className="mt-1 max-w-sm text-sm text-(--lab-ink-dim)">
            {readiness.drivers.length > 0
              ? readiness.drivers.join(" · ")
              : "Log HRV, sleep and how you feel on the Data page for a sharper read."}
          </p>
        </div>
      </div>

      <Link
        href="/plan"
        className="lab-glass-tight flex items-center justify-between gap-4 rounded-2xl border border-(--lab-line) bg-white/5 px-4 py-3 transition-colors hover:bg-white/8 sm:w-72"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-(--lab-race)/15 text-(--lab-race)">
            <CalendarDays className="h-4.5 w-4.5" aria-hidden />
          </span>
          <div>
            <p className="text-xs text-(--lab-muted)">
              {daysToRace <= 0 ? raceName : `T-${daysToRace}d · ${raceName}`}
            </p>
            <p className="text-sm font-medium text-(--lab-ink)">{nextSessionTitle ?? "View training plan"}</p>
            {nextSessionDetail && <p className="text-xs text-(--lab-muted) line-clamp-1">{nextSessionDetail}</p>}
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-(--lab-muted)" aria-hidden />
      </Link>
    </GlassCard>
  );
}
