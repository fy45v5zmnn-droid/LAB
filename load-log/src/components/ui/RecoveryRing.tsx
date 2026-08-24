import { useEffect, useRef, useState } from "react";
import { bandColorVar, bandLabel, recoveryBand } from "../../lib/metrics";

interface RecoveryRingProps {
  /** 0-100, or null when nothing has been logged. */
  value: number | null;
  size?: number;
  /** Uses the brand gradient instead of the status colour. */
  gradient?: boolean;
}

const GRADIENT_ID = "ll-ring-gradient";

/**
 * The headline gauge. Draws in from empty on mount and whenever the
 * score changes, so the number and the arc land together.
 */
export function RecoveryRing({ value, size = 176, gradient = true }: RecoveryRingProps) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);
  const [shown, setShown] = useState(0);
  const raf = useRef(0);

  useEffect(() => {
    const target = value === null ? circumference : circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;
    // Reset to empty, then animate to target on the next frame — that
    // reset is the whole point of the draw-in.
    // oxlint-disable-next-line react/set-state-in-effect
    setOffset(circumference);
    raf.current = requestAnimationFrame(() => {
      raf.current = requestAnimationFrame(() => setOffset(target));
    });
    return () => cancelAnimationFrame(raf.current);
  }, [value, circumference]);

  // Count the number up alongside the arc.
  useEffect(() => {
    if (value === null) {
      // oxlint-disable-next-line react/set-state-in-effect
      setShown(0);
      return;
    }
    const start = performance.now();
    const duration = 900;
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(value * eased));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const band = value === null ? null : recoveryBand(value);
  const stroke = gradient ? `url(#${GRADIENT_ID})` : band ? bandColorVar[band] : "rgba(16,19,31,0.08)";

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" className="h-full w-full" style={{ transform: "rotate(-90deg)" }}>
        <defs>
          <linearGradient id={GRADIENT_ID} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-accent-blue)" />
            <stop offset="52%" stopColor="var(--color-accent-violet)" />
            <stop offset="100%" stopColor="var(--color-accent-pink)" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(16,19,31,0.07)" strokeWidth="9" />
        {value !== null && (
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 1s var(--ease-out-soft)" }}
          />
        )}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {value === null ? (
          <>
            <span className="text-3xl font-semibold text-ink-faint">—</span>
            <span className="mt-1 text-[10px] font-medium uppercase tracking-widest text-ink-faint">à saisir</span>
          </>
        ) : (
          <>
            <span className="text-[44px] font-semibold leading-none tracking-tight text-ink">
              {shown}
              <span className="align-top text-lg font-medium text-ink-muted">%</span>
            </span>
            <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
              récupération
            </span>
          </>
        )}
      </div>

      {band && (
        <span className="sr-only">{bandLabel[band]}</span>
      )}
    </div>
  );
}
