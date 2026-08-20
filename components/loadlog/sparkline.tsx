"use client";

import { useEffect, useState } from "react";

interface SparklineProps {
  values: number[];
  color: string;
}

export function Sparkline({ values, color }: SparklineProps) {
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    // Reset then re-draw next frame — the stroke-draw animation this is for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDrawn(false);
    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => setDrawn(true));
      return () => cancelAnimationFrame(raf2);
    });
    return () => cancelAnimationFrame(raf1);
  }, [values]);

  if (values.length < 2) {
    return <div className="flex-1 text-[10px] text-(--ll-faint)">pas assez de points</div>;
  }

  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const w = 100, h = 28, pad = 3;
  const pts = values.map((v, i) => {
    const x = pad + (i * (w - 2 * pad)) / (values.length - 1);
    const y = h - pad - ((v - min) / range) * (h - 2 * pad);
    return [x, y] as const;
  });
  const path = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const area = path + ` L${pts[pts.length - 1][0]},${h} L${pts[0][0]},${h} Z`;

  return (
    <div
      className="flex-1"
      style={{
        clipPath: drawn ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
        transition: "clip-path 1.1s cubic-bezier(.22,.9,.32,1)",
      }}
    >
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ height: 28, width: "100%", overflow: "visible" }}>
        <path d={area} fill={color} opacity={0.1} />
        <path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
