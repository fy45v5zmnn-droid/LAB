import { GlassCard } from "../ui/GlassCard";
import { GradientRing } from "../ui/GradientRing";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { recoveryAdvice, recoveryBand } from "../../lib/metrics";
import { formatLong } from "../../lib/date";

export function RecoveryHero({ date, recovery, onLog }) {
  const score = recovery?.score ?? null;
  const band = recoveryBand(score);

  return (
    <GlassCard rule className="animate-rise">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
        <GradientRing
          value={score ?? 0}
          size={176}
          strokeWidth={15}
          label={
            <span className="text-[44px] font-extrabold leading-none tracking-tight tnum">
              {score ?? "—"}
              {score != null && <span className="text-xl font-bold text-ink-muted">%</span>}
            </span>
          }
          sublabel={
            <span className="mt-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">
              Recovery
            </span>
          }
        />

        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span
              className="rounded-full px-2.5 py-1 text-xs font-bold"
              style={{
                background: `color-mix(in oklab, ${band.color} 15%, transparent)`,
                color: band.color,
              }}
            >
              {band.label}
            </span>
            <span className="text-xs font-medium text-ink-muted">{formatLong(date)}</span>
            {recovery?.derived && (
              <span className="rounded-full bg-ink/6 px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                derived
              </span>
            )}
          </div>

          <h1 className="mt-3 text-xl font-extrabold tracking-tight sm:text-2xl">
            {recoveryAdvice(score)}
          </h1>

          {recovery?.drivers?.length > 0 && (
            <p className="mt-1.5 text-sm text-ink-muted">{recovery.drivers.join(" · ")}</p>
          )}

          {score == null && (
            <div className="mt-4 flex justify-center sm:justify-start">
              <Button variant="primary" onClick={onLog}>
                <Icon name="plus" className="size-4" />
                Log today
              </Button>
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
