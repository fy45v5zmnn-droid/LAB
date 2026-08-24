import { dayTss, flatDays, resolveDay, type PlanDay } from "./plan";
import type { Activity, DayEntry, EntryMap } from "./storage";

/* ============================================================
   Derived metrics.

   Deliberately simple and transparent — these are training
   heuristics for one athlete's dashboard, not a physiological
   model. Every function is pure so it can be unit-tested.
   ============================================================ */

export const MS_PER_DAY = 86_400_000;

export function isoDay(d: Date): string {
  // Local calendar day, not UTC — a 23:00 entry must not land on tomorrow.
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export function todayIso(): string {
  return isoDay(new Date());
}

export function shiftIso(iso: string, days: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * MS_PER_DAY).toISOString().slice(0, 10);
}

const MONTHS_FR = ["janv", "févr", "mars", "avr", "mai", "juin", "juil", "août", "sept", "oct", "nov", "déc"];

export function shortDate(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${parseInt(d, 10)} ${MONTHS_FR[parseInt(m, 10) - 1]}`;
}

/** The n calendar days ending at `end`, oldest first. */
export function dayRange(end: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => shiftIso(end, i - (n - 1)));
}

/* --- recovery ------------------------------------------------------------- */

export type RecoveryBand = "good" | "moderate" | "low";

export function recoveryBand(score: number): RecoveryBand {
  if (score >= 67) return "good";
  if (score >= 34) return "moderate";
  return "low";
}

export const bandLabel: Record<RecoveryBand, string> = {
  good: "Bien récupéré",
  moderate: "Récupération partielle",
  low: "Récupération basse",
};

export const bandColorVar: Record<RecoveryBand, string> = {
  good: "var(--color-good)",
  moderate: "var(--color-moderate)",
  low: "var(--color-low)",
};

/**
 * A recovery score from whatever was logged.
 *
 * If a score was entered by hand it wins outright. Otherwise it is
 * estimated from HRV, resting HR and sleep against the athlete's own
 * rolling baseline — each contributing only when present, so a
 * partially filled entry still produces something useful.
 */
export function deriveRecovery(entry: DayEntry | undefined, baseline: Baseline): number | null {
  if (!entry) return null;
  if (typeof entry.recovery === "number") return clamp(entry.recovery, 0, 100);

  const parts: number[] = [];

  if (typeof entry.hrv === "number" && baseline.hrv) {
    // Ratio to baseline, mapped so parity = 70 and ±30% spans the scale.
    const ratio = entry.hrv / baseline.hrv;
    parts.push(clamp(70 + (ratio - 1) * 100, 0, 100));
  }
  if (typeof entry.rhr === "number" && baseline.rhr) {
    // Resting HR is inverted: above baseline is worse.
    const delta = entry.rhr - baseline.rhr;
    parts.push(clamp(70 - delta * 6, 0, 100));
  }
  if (typeof entry.sleep === "number") {
    parts.push(clamp((entry.sleep / 8) * 90, 0, 100));
  }

  if (parts.length === 0) return null;
  return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);
}

export interface Baseline {
  hrv: number | null;
  rhr: number | null;
  sleep: number | null;
}

/** Rolling mean of the last `window` entries that carry each field. */
export function computeBaseline(entries: DayEntry[], window = 7): Baseline {
  const pick = (key: "hrv" | "rhr" | "sleep"): number | null => {
    const vals = entries
      .filter((e) => typeof e[key] === "number")
      .slice(-window)
      .map((e) => e[key] as number);
    if (vals.length === 0) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };
  return { hrv: pick("hrv"), rhr: pick("rhr"), sleep: pick("sleep") };
}

/* --- training load -------------------------------------------------------- */

/**
 * Actual load for a day: Strava activities if any were pulled, else the
 * planned TSS when the session was marked complete. Manual RPE acts as a
 * fallback estimate (RPE × minutes / 10, the session-RPE convention).
 */
export function actualLoad(
  iso: string,
  entries: EntryMap,
  activitiesByDay: Map<string, Activity[]>,
): number {
  const acts = activitiesByDay.get(iso);
  if (acts && acts.length > 0) {
    return Math.round(acts.reduce((n, a) => n + activityLoad(a), 0));
  }
  const entry = entries[iso];
  if (entry?.completed) {
    const planned = plannedLoad(iso);
    if (planned > 0) return planned;
  }
  if (entry?.rpe) {
    // No duration recorded, so assume a nominal hour.
    return Math.round(entry.rpe * 60 / 10);
  }
  return 0;
}

/** Strava has no TSS, so approximate with suffer score, else duration × intensity. */
export function activityLoad(a: Activity): number {
  if (typeof a.sufferScore === "number" && a.sufferScore > 0) return a.sufferScore;
  const hours = a.movingSeconds / 3600;
  return Math.round(hours * 55);
}

export function plannedLoad(iso: string): number {
  const found = flatDays.find((f) => f.day.date === iso);
  return found ? dayTss(found.day) : 0;
}

/** The plan week containing `iso`, with planned and actual totals. */
export function weekSummary(iso: string, entries: EntryMap, activitiesByDay: Map<string, Activity[]>) {
  const { week } = resolveDay(iso);
  const plannedTss = week.targets.tss;
  const days = week.days.map((d: PlanDay) => ({
    date: d.date,
    dow: d.dow,
    planned: dayTss(d),
    actual: actualLoad(d.date, entries, activitiesByDay),
  }));
  const actualTss = days.reduce((n, d) => n + d.actual, 0);
  return { week, days, plannedTss, actualTss };
}

/* --- series for the trend charts ------------------------------------------ */

export interface TrendPoint {
  date: string;
  label: string;
  recovery: number | null;
  load: number;
  planned: number;
  sleep: number | null;
}

export function buildTrend(
  end: string,
  days: number,
  entries: EntryMap,
  activitiesByDay: Map<string, Activity[]>,
): TrendPoint[] {
  const list = entriesList(entries);
  return dayRange(end, days).map((date) => {
    const entry = entries[date];
    // Baseline uses only entries up to that day, so the chart does not
    // retroactively re-score past days with future data.
    const baseline = computeBaseline(list.filter((e) => e.date <= date));
    return {
      date,
      label: shortDate(date),
      recovery: deriveRecovery(entry, baseline),
      load: actualLoad(date, entries, activitiesByDay),
      planned: plannedLoad(date),
      sleep: typeof entry?.sleep === "number" ? entry.sleep : null,
    };
  });
}

function entriesList(map: EntryMap): DayEntry[] {
  return Object.values(map).sort((a, b) => a.date.localeCompare(b.date));
}

/* --- helpers -------------------------------------------------------------- */

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h > 0 ? `${h}h${String(m).padStart(2, "0")}` : `${m} min`;
}

/** Pace in min/km from distance and moving time. */
export function formatPace(km: number, seconds: number): string {
  if (km <= 0 || seconds <= 0) return "—";
  const secPerKm = seconds / km;
  const m = Math.floor(secPerKm / 60);
  const s = Math.round(secPerKm % 60);
  return `${m}:${String(s).padStart(2, "0")}/km`;
}

export function groupActivitiesByDay(list: Activity[]): Map<string, Activity[]> {
  const map = new Map<string, Activity[]>();
  for (const a of list) {
    const key = a.startDate.slice(0, 10);
    const arr = map.get(key);
    if (arr) arr.push(a);
    else map.set(key, [a]);
  }
  return map;
}
