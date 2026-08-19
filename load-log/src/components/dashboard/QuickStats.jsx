import { StatTile } from "../ui/StatTile";
import { Icon } from "../ui/Icon";
import { mean, recentValues } from "../../lib/metrics";

/** Compares today's value to the mean of the preceding readings. */
function buildDelta(value, baseline, higherIsBetter) {
  if (value == null || baseline.length < 3) return null;
  const base = mean(baseline);
  if (!base) return null;
  const diff = value - base;
  if (Math.abs(diff) < base * 0.02) return null; // within noise, don't shout
  const up = diff > 0;
  return {
    text: `${up ? "+" : ""}${diff.toFixed(Math.abs(diff) < 10 ? 1 : 0)} vs avg`,
    good: higherIsBetter ? up : !up,
  };
}

export function QuickStats({ today, history }) {
  const hrvBase = recentValues(history, (e) => e.hrv, 14);
  const rhrBase = recentValues(history, (e) => e.restingHr, 14);
  const sleepBase = recentValues(history, (e) => e.sleepHours, 14);

  const stats = [
    {
      label: "Sleep",
      value: today?.sleepHours != null ? today.sleepHours.toFixed(1) : null,
      unit: "h",
      accent: "var(--color-grad-1)",
      icon: <Icon name="bed" className="size-3.5" />,
      delta: buildDelta(today?.sleepHours, sleepBase, true),
      foot: sleepBase.length >= 3 ? `avg ${mean(sleepBase).toFixed(1)}h` : "building baseline",
    },
    {
      label: "HRV",
      value: today?.hrv ?? null,
      unit: "ms",
      accent: "var(--color-grad-2)",
      icon: <Icon name="pulse" className="size-3.5" />,
      delta: buildDelta(today?.hrv, hrvBase, true),
      foot: hrvBase.length >= 3 ? `avg ${Math.round(mean(hrvBase))}ms` : "building baseline",
    },
    {
      label: "Resting HR",
      value: today?.restingHr ?? null,
      unit: "bpm",
      accent: "var(--color-grad-3)",
      icon: <Icon name="heart" className="size-3.5" />,
      delta: buildDelta(today?.restingHr, rhrBase, false),
      foot: rhrBase.length >= 3 ? `avg ${Math.round(mean(rhrBase))}bpm` : "building baseline",
    },
    {
      label: "Session RPE",
      value: today?.rpe ?? null,
      unit: "/10",
      accent: "var(--color-warn)",
      icon: <Icon name="flame" className="size-3.5" />,
      foot: today?.rpe == null ? "not logged" : "today",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {stats.map((s, i) => (
        <StatTile
          key={s.label}
          {...s}
          className="animate-rise"
          style={{ animationDelay: `${120 + i * 50}ms` }}
        />
      ))}
    </div>
  );
}
