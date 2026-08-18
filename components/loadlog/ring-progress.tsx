"use client";

import { useEffect, useRef, useState } from "react";

interface RingProgressProps {
  /** 0-100, or null for "no data". */
  value: number | null;
  color: string;
  size?: number;
  label: string;
  sublabel: string;
}

export function RingProgress({ value, color, size = 96, label, sublabel }: RingProgressProps) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const [offset, setOffset] = useState(circ);
  const raf = useRef(0);

  useEffect(() => {
    const target = value != null ? circ - (value / 100) * circ : circ;
    // Reset to the "empty" offset, then animate to target next frame — the
    // draw-in effect this ring is for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOffset(circ);
    raf.current = requestAnimationFrame(() => {
      raf.current = requestAnimationFrame(() => setOffset(target));
    });
    return () => cancelAnimationFrame(raf.current);
  }, [value, circ]);

  return (
    <div
      className="ll-motion-safe relative flex-shrink-0"
      style={{ width: size, height: size, animation: "ll-breathe 4s ease-in-out infinite" }}
    >
      <svg viewBox="0 0 120 120" style={{ transform: "rotate(-90deg)" }} className="h-full w-full">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--ll-line-soft)" strokeWidth="9" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={value != null ? color : "var(--ll-line-soft)"}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(.22,.9,.32,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="ll-display text-2xl font-bold">{value != null ? value : "–"}</div>
        <div className="ll-mono -mt-0.5 text-[8.5px] uppercase tracking-wide text-(--ll-muted)">
          {value != null ? label : sublabel}
        </div>
      </div>
    </div>
  );
}
