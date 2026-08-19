interface SparklineProps {
  values: number[];
  accent?: string; // CSS color for the current/last point + trailing segment
  width?: number;
  height?: number;
  className?: string;
}

/** A minimal 2px trend line — de-emphasized history, accent-colored final segment, per dataviz mark specs. */
export function Sparkline({ values, accent = "var(--lab-teal)", width = 96, height = 28, className }: SparklineProps) {
  const clean = values.filter((v) => Number.isFinite(v));
  if (clean.length < 2) {
    return <div className={className} style={{ width, height }} aria-hidden />;
  }
  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const span = max - min || 1;
  const stepX = width / (clean.length - 1);
  const points = clean.map((v, i) => {
    const x = i * stepX;
    const y = height - ((v - min) / span) * (height - 6) - 3;
    return [x, y] as const;
  });
  const path = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = points[points.length - 1];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-label={`Trend across ${clean.length} recent readings, from ${min.toFixed(1)} to ${max.toFixed(1)}`}
    >
      <path d={path} fill="none" stroke="var(--lab-faint)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />
      <circle cx={last[0]} cy={last[1]} r={3} fill={accent} stroke="var(--lab-void)" strokeWidth={2} />
    </svg>
  );
}
