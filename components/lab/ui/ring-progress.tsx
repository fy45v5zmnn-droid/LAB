import type { ReactNode } from "react";

interface RingProgressProps {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  accent?: string;
  trackAccent?: string;
  label?: ReactNode;
  sublabel?: ReactNode;
}

export function RingProgress({
  value,
  size = 120,
  strokeWidth = 10,
  accent = "var(--lab-teal)",
  trackAccent = "rgba(255,255,255,0.08)",
  label,
  sublabel,
}: RingProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const center = size / 2;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" role="img" aria-label={`${Math.round(clamped)} percent`}>
        <circle cx={center} cy={center} r={radius} fill="none" stroke={trackAccent} strokeWidth={strokeWidth} />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={accent}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset .6s cubic-bezier(.22,.9,.32,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {label}
        {sublabel}
      </div>
    </div>
  );
}
