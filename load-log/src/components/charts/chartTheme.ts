/** Axis and grid styling shared by every chart, kept out of the
 *  component file so fast-refresh stays effective there. */

export const axisProps = {
  stroke: "transparent",
  tick: { fill: "#737a92", fontSize: 11 },
  tickLine: false,
  axisLine: false,
} as const;

export const gridProps = {
  stroke: "rgba(16,19,31,0.07)",
  strokeWidth: 1,
  vertical: false,
} as const;
