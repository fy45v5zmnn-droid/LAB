"use client";

import { useEffect, useRef, useState } from "react";

function tierColor(score: number) {
  if (score >= 67) return "var(--cad-good)";
  if (score >= 34) return "var(--cad-warning)";
  return "var(--cad-critical)";
}
function tierLabel(score: number) {
  if (score >= 67) return "Well recovered";
  if (score >= 34) return "Moderate";
  return "Low, take it easy";
}

export function RecoveryRing({ score }: { score: number }) {
  const r = 58;
  const circ = 2 * Math.PI * r;
  const [offset, setOffset] = useState(circ);
  const raf = useRef(0);

  useEffect(() => {
    const target = circ - (score / 100) * circ;
    // Reset to the "empty" offset, then animate to target next frame.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOffset(circ);
    raf.current = requestAnimationFrame(() => {
      raf.current = requestAnimationFrame(() => setOffset(target));
    });
    return () => cancelAnimationFrame(raf.current);
  }, [score, circ]);

  const color = tierColor(score);

  return (
    <div className="flex items-center gap-5">
      <div className="relative size-32 flex-shrink-0">
        <svg viewBox="0 0 132 132" className="size-full" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="66" cy="66" r={r} fill="none" stroke="var(--cad-panel-2)" strokeWidth="10" />
          <circle
            cx="66"
            cy="66"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(.22,.9,.32,1)" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="cad-mono cad-tabular text-3xl font-semibold">{score}</span>
          <span className="cad-mono text-[10px] uppercase tracking-wide text-(--cad-muted)">recovery</span>
        </div>
      </div>
      <div>
        <div className="text-sm font-medium" style={{ color }}>
          {tierLabel(score)}
        </div>
        <p className="mt-1 max-w-[22ch] text-xs leading-relaxed text-(--cad-muted)">
          From last night&apos;s HRV, resting heart rate, and sleep duration.
        </p>
      </div>
    </div>
  );
}
