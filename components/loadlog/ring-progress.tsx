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

export function RingProgress({ value, color, size = 92, label, sublabel }: RingProgressProps) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const [offset, setOffset] = useState(circ);
  const raf = useRef(0);

  useEffect(() => {
    const target = value != null ? circ - (Math.min(100, Math.max(0, value)) / 100) * circ : circ;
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
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" style={{ transform: "rotate(-90deg)" }} className="h-full w-full">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={value != null ? color : "rgba(255,255,255,0.08)"}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 1.1s cubic-bezier(.22,.9,.32,1)",
            filter: value != null ? `drop-shadow(0 0 6px ${color}66)` : undefined,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="ll-num text-[28px] font-semibold leading-none">{value != null ? value : "–"}</div>
        <div className="ll-mono mt-1.5 text-[8px] uppercase tracking-[0.14em] text-(--ll-muted)">
          {value != null ? label : sublabel}
        </div>
      </div>
    </div>
  );
}
