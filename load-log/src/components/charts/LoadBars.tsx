import { Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { TooltipCard } from "./ChartTooltip";
import { axisProps, gridProps } from "./chartTheme";

export interface LoadDatum {
  label: string;
  planned: number;
  actual: number;
}

/**
 * Planned versus actual load. Planned sits behind in a flat neutral so
 * the accent belongs entirely to what was really done.
 */
export function LoadBars({ data, height = 200 }: { data: LoadDatum[]; height?: number }) {
  const hasActual = data.some((d) => d.actual > 0);

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barGap={-14}>
          <defs>
            <linearGradient id="ll-load-actual" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent-violet)" />
              <stop offset="100%" stopColor="var(--color-accent-blue)" />
            </linearGradient>
          </defs>

          <CartesianGrid {...gridProps} />
          <XAxis dataKey="label" {...axisProps} />
          <YAxis width={38} {...axisProps} />

          <Tooltip
            cursor={{ fill: "rgba(16,19,31,0.04)" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as LoadDatum;
              return (
                <TooltipCard
                  title={p.label}
                  rows={[
                    { label: "Prévu", value: `${p.planned} TSS`, color: "rgba(16,19,31,0.18)" },
                    {
                      label: "Réalisé",
                      value: p.actual > 0 ? `${p.actual} TSS` : "—",
                      color: "var(--color-accent-violet)",
                    },
                  ]}
                />
              );
            }}
          />

          <Bar
            dataKey="planned"
            fill="rgba(16,19,31,0.10)"
            radius={[4, 4, 4, 4]}
            barSize={14}
            isAnimationActive
            animationDuration={800}
          />
          {hasActual && (
            <Bar
              dataKey="actual"
              fill="url(#ll-load-actual)"
              radius={[4, 4, 4, 4]}
              barSize={14}
              isAnimationActive
              animationDuration={950}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
