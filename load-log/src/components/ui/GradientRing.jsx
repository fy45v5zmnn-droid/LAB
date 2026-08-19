import { useEffect, useRef, useState } from "react";

const GRADIENT_STOPS = [
  { offset: "0%", color: "#3b82f6" },
  { offset: "55%", color: "#8b5cf6" },
  { offset: "100%", color: "#ec4899" },
];

/**
 * Radial gauge with the brand gradient as its stroke.
 * Sweeps from 0 to `value` on mount so the number and arc arrive together.
 */
export function GradientRing({
  value = 0,
  size = 172,
  strokeWidth = 14,
  label,
  sublabel,
  trackColor = "rgba(20,22,31,0.07)",
  gradientId = "ring-gradient",
  animate = true,
}) {
  const target = Math.max(0, Math.min(100, value));
  const [shown, setShown] = useState(animate ? 0 : target);
  const raf = useRef(null);

  useEffect(() => {
    if (!animate) {
      setShown(target);
      return;
    }
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setShown(target);
      return;
    }
    const start = performance.now();
    const from = 0;
    const duration = 900;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(from + (target - from) * eased);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => raf.current && cancelAnimationFrame(raf.current);
  }, [target, animate]);

  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - shown / 100);
  const center = size / 2;

  return (
    <div
      className="relative inline-grid place-items-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="img"
        aria-label={`${Math.round(target)} percent`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            {GRADIENT_STOPS.map((s) => (
              <stop key={s.offset} offset={s.offset} stopColor={s.color} />
            ))}
          </linearGradient>
        </defs>
        <circle
          cx={center}
          cy={center}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={center}
          cy={center}
          r={r}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        {label}
        {sublabel}
      </div>
    </div>
  );
}
