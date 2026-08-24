"use client";

import { useEffect, useState } from "react";

/**
 * All the lab's plots share one trick: the SVG is stretched
 * (`preserveAspectRatio="none"`), so strokes use `non-scaling-stroke`
 * and markers are HTML — a stretched <circle> renders as an ellipse.
 * The reveal is a container clip-wipe rather than a stroke dash,
 * because dash lengths are screen-relative once the stroke stops
 * scaling, which breaks a dash-based draw-in into gaps.
 */
function useReveal(dep: unknown) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShown(false);
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    return () => cancelAnimationFrame(r);
  }, [dep]);
  return shown;
}

export interface SeriesPoint {
  label: string;
  value: number;
}

/** Multi-series line plot with a shared hover crosshair. */
export function LinePlot({
  series,
  height = 168,
  yMin,
  yMax,
  format = (v: number) => String(Math.round(v)),
}: {
  series: { name: string; color: string; points: SeriesPoint[] }[];
  height?: number;
  yMin?: number;
  yMax?: number;
  format?: (v: number) => string;
}) {
  const shown = useReveal(series);
  const [hover, setHover] = useState<number | null>(null);

  const all = series.flatMap((s) => s.points.map((p) => p.value));
  if (all.length === 0) return null;
  const lo = yMin ?? Math.floor((Math.min(...all) - 5) / 10) * 10;
  const hi = yMax ?? Math.ceil((Math.max(...all) + 5) / 10) * 10;
  const n = series[0].points.length;

  const W = 100, H = 50, padX = 2, padY = 4;
  const xy = (i: number, v: number) => {
    const x = n === 1 ? W / 2 : padX + (i * (W - 2 * padX)) / (n - 1);
    const y = H - padY - ((v - lo) / (hi - lo || 1)) * (H - 2 * padY);
    return [x, y] as const;
  };

  const active = hover ?? n - 1;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-wrap gap-3.5">
          {series.map((s) => (
            <span key={s.name} className="lab-mono flex items-center gap-1.5 text-[10px] text-(--lab-muted)">
              <i className="h-0.5 w-3 rounded-full" style={{ background: s.color }} />
              {s.name}
            </span>
          ))}
        </div>
        <span className="lab-mono text-[10px] text-(--lab-dim)">
          {series[0].points[active]?.label}
          {series.map((s) => ` · ${format(s.points[active]?.value ?? 0)}`)}
        </span>
      </div>

      <div className="relative" onMouseLeave={() => setHover(null)}>
        <div
          style={{
            clipPath: shown ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
            transition: "clip-path 1.1s cubic-bezier(.22,.9,.32,1)",
          }}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: "100%", height, overflow: "visible" }}>
            {[lo, (lo + hi) / 2, hi].map((v) => (
              <line
                key={v}
                x1={0}
                y1={xy(0, v)[1]}
                x2={W}
                y2={xy(0, v)[1]}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth={0.3}
              />
            ))}
            {series.map((s) => (
              <path
                key={s.name}
                d={s.points
                  .map((p, i) => {
                    const [x, y] = xy(i, p.value);
                    return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
                  })
                  .join(" ")}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
            {hover !== null && (
              <line
                x1={xy(hover, lo)[0]}
                y1={padY}
                x2={xy(hover, lo)[0]}
                y2={H - padY}
                stroke="rgba(255,255,255,0.24)"
                strokeWidth={0.4}
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>

          <div className="pointer-events-none absolute inset-0">
            {series.flatMap((s) =>
              s.points.map((p, i) => {
                const [x, y] = xy(i, p.value);
                const on = hover === i;
                const size = on ? 9 : 4;
                return (
                  <span
                    key={`${s.name}-${i}`}
                    className="absolute rounded-full"
                    style={{
                      left: `${(x / W) * 100}%`,
                      top: `${(y / H) * 100}%`,
                      width: size,
                      height: size,
                      marginLeft: -size / 2,
                      marginTop: -size / 2,
                      background: s.color,
                      boxShadow: on ? "0 0 0 2px #06070a" : "none",
                      transition: "width .15s, height .15s, margin .15s",
                    }}
                  />
                );
              }),
            )}
          </div>
        </div>

        <div className="absolute inset-0 flex">
          {Array.from({ length: n }, (_, i) => (
            <button
              key={i}
              className="flex-1"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              aria-label={`${series[0].points[i]?.label}: ${format(series[0].points[i]?.value ?? 0)}`}
            />
          ))}
        </div>
      </div>

      <div className="lab-mono mt-2 flex justify-between text-[9px] text-(--lab-faint)">
        <span>{series[0].points[0]?.label}</span>
        <span>{series[0].points[n - 1]?.label}</span>
      </div>
    </div>
  );
}

/** Vertical bars — weekly volume, planned against completed. */
export function BarPlot({
  data,
  height = 150,
  color,
  ghostColor = "rgba(255,255,255,0.10)",
}: {
  data: { label: string; value: number; ghost?: number }[];
  height?: number;
  color: string;
  ghostColor?: string;
}) {
  const shown = useReveal(data);
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => Math.max(d.value, d.ghost ?? 0)), 1);

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <span className="lab-mono text-[10px] text-(--lab-dim)">
          {hover !== null
            ? `${data[hover].label} · ${data[hover].value}${data[hover].ghost !== undefined ? ` / ${data[hover].ghost}` : ""}`
            : `pic ${max}`}
        </span>
      </div>
      <div className="flex items-end gap-1.5" style={{ height }} onMouseLeave={() => setHover(null)}>
        {data.map((d, i) => (
          <button
            key={i}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            className="relative flex h-full flex-1 flex-col justify-end"
            aria-label={`${d.label}: ${d.value}`}
          >
            {d.ghost !== undefined && (
              <span
                className="absolute inset-x-0 bottom-0 rounded-[3px]"
                style={{ height: shown ? `${(d.ghost / max) * 100}%` : 0, background: ghostColor, transition: "height .8s cubic-bezier(.22,.9,.32,1)" }}
              />
            )}
            <span
              className="relative rounded-[3px]"
              style={{
                height: shown ? `${(d.value / max) * 100}%` : 0,
                background: color,
                opacity: hover === null || hover === i ? 1 : 0.55,
                transition: `height .8s cubic-bezier(.22,.9,.32,1) ${i * 35}ms, opacity .2s`,
              }}
            />
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5">
        {data.map((d, i) => (
          <span
            key={i}
            className={`lab-mono flex-1 text-center text-[9px] ${hover === i ? "text-(--lab-dim)" : "text-(--lab-faint)"}`}
          >
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}
