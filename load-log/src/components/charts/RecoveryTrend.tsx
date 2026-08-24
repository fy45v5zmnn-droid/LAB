import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TrendPoint } from "../../lib/metrics";
import { TooltipCard } from "./ChartTooltip";
import { axisProps, gridProps } from "./chartTheme";

interface Props {
  data: TrendPoint[];
  height?: number;
}

/**
 * Recovery over time. Gaps are honest: days with nothing logged render
 * as breaks in the line rather than being interpolated across.
 */
export function RecoveryTrend({ data, height = 220 }: Props) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="ll-recovery-stroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--color-accent-blue)" />
              <stop offset="52%" stopColor="var(--color-accent-violet)" />
              <stop offset="100%" stopColor="var(--color-accent-pink)" />
            </linearGradient>
            <linearGradient id="ll-recovery-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent-violet)" stopOpacity={0.18} />
              <stop offset="100%" stopColor="var(--color-accent-violet)" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid {...gridProps} />
          <XAxis dataKey="label" {...axisProps} interval="preserveStartEnd" minTickGap={24} />
          <YAxis domain={[0, 100]} ticks={[0, 50, 100]} width={38} {...axisProps} />

          <Tooltip
            cursor={{ stroke: "rgba(16,19,31,0.18)", strokeWidth: 1 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as TrendPoint;
              return (
                <TooltipCard
                  title={p.label}
                  rows={[
                    {
                      label: "Récupération",
                      value: p.recovery === null ? "non saisi" : `${p.recovery}%`,
                      color: "var(--color-accent-violet)",
                    },
                    { label: "Sommeil", value: p.sleep === null ? "—" : `${p.sleep} h` },
                  ]}
                />
              );
            }}
          />

          <Area
            type="monotone"
            dataKey="recovery"
            stroke="none"
            fill="url(#ll-recovery-fill)"
            connectNulls={false}
            isAnimationActive
            animationDuration={900}
          />
          <Line
            type="monotone"
            dataKey="recovery"
            stroke="url(#ll-recovery-stroke)"
            strokeWidth={2}
            connectNulls={false}
            dot={{ r: 3, fill: "#fff", stroke: "var(--color-accent-violet)", strokeWidth: 2 }}
            activeDot={{ r: 5, fill: "var(--color-accent-violet)", stroke: "#fff", strokeWidth: 2 }}
            isAnimationActive
            animationDuration={1100}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
