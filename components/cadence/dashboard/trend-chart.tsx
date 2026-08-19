"use client";

import { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

interface Point {
  label: string;
  value: number;
}

export function TrendChart({
  title,
  unit,
  points,
  color = "var(--cad-seq-400)",
}: {
  title: string;
  unit: string;
  points: Point[];
  color?: string;
}) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const w = 640;
  const h = 220;
  const pad = 28;

  const { path, area, coords, min, max } = useMemo(() => {
    const values = points.map((p) => p.value);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const range = max - min || 1;
    const coords = points.map((p, i) => {
      const x = pad + (i * (w - 2 * pad)) / (points.length - 1);
      const y = h - pad - ((p.value - min) / range) * (h - 2 * pad);
      return [x, y] as const;
    });
    const path = coords.map((c, i) => (i === 0 ? "M" : "L") + c[0].toFixed(1) + "," + c[1].toFixed(1)).join(" ");
    const area = path + ` L${coords[coords.length - 1][0]},${h - pad} L${coords[0][0]},${h - pad} Z`;
    return { path, area, coords, min, max };
  }, [points]);

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * w;
    let nearest = 0;
    let best = Infinity;
    coords.forEach((c, i) => {
      const d = Math.abs(c[0] - relX);
      if (d < best) {
        best = d;
        nearest = i;
      }
    });
    setHover(nearest);
  }

  const active = hover != null ? coords[hover] : null;
  const activePoint = hover != null ? points[hover] : null;

  return (
    <div className="cad-glass rounded-2xl p-5">
      <div className="flex items-baseline justify-between">
        <span className="cad-mono text-[11px] uppercase tracking-wide text-(--cad-muted)">{title}</span>
        <span className="cad-mono cad-tabular text-sm text-(--cad-text-dim)">
          {points[points.length - 1].value}
          {unit} today
        </span>
      </div>
      <div className="relative mt-3">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${w} ${h}`}
          className="w-full touch-none"
          preserveAspectRatio="none"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1={pad}
              x2={w - pad}
              y1={pad + f * (h - 2 * pad)}
              y2={pad + f * (h - 2 * pad)}
              stroke="var(--cad-line)"
              strokeWidth={1}
            />
          ))}
          <path d={area} fill={color} opacity={0.1} />
          <motion.path
            d={path}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          />
          <circle
            cx={coords[coords.length - 1][0]}
            cy={coords[coords.length - 1][1]}
            r={4}
            fill={color}
            stroke="var(--cad-panel)"
            strokeWidth={2}
          />
          {active && (
            <>
              <line x1={active[0]} x2={active[0]} y1={pad} y2={h - pad} stroke="var(--cad-line-strong)" strokeWidth={1} />
              <circle cx={active[0]} cy={active[1]} r={5} fill={color} stroke="var(--cad-panel)" strokeWidth={2} />
            </>
          )}
        </svg>

        {active && activePoint && (
          <div
            className="cad-mono pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg border border-(--cad-line-strong) bg-(--cad-panel-2) px-2.5 py-1.5 text-xs shadow-lg"
            style={{ left: `${(active[0] / w) * 100}%` }}
          >
            <div className="text-(--cad-muted)">{activePoint.label}</div>
            <div className="cad-tabular font-semibold text-(--cad-text)">
              {activePoint.value}
              {unit}
            </div>
          </div>
        )}
      </div>
      <div className="cad-mono mt-1 flex justify-between text-[10px] text-(--cad-faint)">
        <span>
          {min}
          {unit}
        </span>
        <span>
          {max}
          {unit}
        </span>
      </div>
    </div>
  );
}
