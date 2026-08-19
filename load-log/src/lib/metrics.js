import { addDays, diffDays, todayISO } from "./date";

/* ============================================================
   Day entry shape (all fields optional except date):
   {
     date: "2026-08-19",
     recovery: 72,        // 0-100, either entered manually or derived
     sleepHours: 7.5,
     hrv: 62,             // rMSSD, ms
     restingHr: 48,
     rpe: 6,              // session RPE, 1-10
     notes: "legs heavy",
     source: "manual"
   }

   Activities come from Strava (or manual) and are stored separately:
   {
     id, date, type: "Run"|"Ride"|…, name,
     distanceKm, durationMin, elevationM, avgHr, paceSecPerKm, source
   }
   ============================================================ */

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

export function stdDev(a) {
  if (a.length < 2) return 0;
  const m = mean(a);
  return Math.sqrt(mean(a.map((v) => (v - m) ** 2)));
}

/** Standard deviations from baseline. Returns 0 when history is too thin to judge. */
export function zScore(value, baseline) {
  if (baseline.length < 3) return 0;
  const s = stdDev(baseline);
  return s === 0 ? 0 : (value - mean(baseline)) / s;
}

export function byDateAsc(list) {
  return [...list].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export function latest(list) {
  const s = byDateAsc(list);
  return s.length ? s[s.length - 1] : null;
}

/** Values of one field over the most recent `n` entries, oldest first. */
export function recentValues(list, pick, n) {
  return byDateAsc(list)
    .map(pick)
    .filter((v) => v != null && Number.isFinite(v))
    .slice(-n);
}

export function withinLastDays(list, days) {
  const t = todayISO();
  return list.filter((e) => {
    const d = diffDays(e.date, t);
    return d >= 0 && d < days;
  });
}

export function sumBy(list, pick) {
  return list.reduce((acc, e) => acc + (pick(e) || 0), 0);
}

/* ---------------- recovery ---------------- */

/**
 * Derives a 0-100 recovery score from HRV and resting HR relative to the
 * athlete's own rolling baseline, plus sleep. Deliberately mirrors the
 * inputs WHOOP-style scores use, but computed transparently here.
 *
 * Returns null when there isn't enough signal — better to show nothing than
 * a confident number built on one data point.
 */
export function deriveRecovery(entries, forDate = todayISO()) {
  const history = byDateAsc(entries).filter((e) => e.date < forDate);
  const today = entries.find((e) => e.date === forDate);
  if (!today) return null;

  // An explicitly entered score always wins over the derived one.
  if (today.recovery != null && Number.isFinite(today.recovery)) {
    return { score: clamp(Math.round(today.recovery), 0, 100), derived: false, drivers: [] };
  }

  const hrvBase = recentValues(history, (e) => e.hrv, 14);
  const rhrBase = recentValues(history, (e) => e.restingHr, 14);
  const drivers = [];
  let weighted = 0;
  let weight = 0;

  if (today.hrv != null && hrvBase.length >= 3) {
    const z = zScore(today.hrv, hrvBase);
    weighted += clamp(50 + z * 22, 0, 100) * 0.45;
    weight += 0.45;
    if (z <= -1) drivers.push("HRV below your baseline");
    else if (z >= 1) drivers.push("HRV above your baseline");
  }
  if (today.restingHr != null && rhrBase.length >= 3) {
    const z = zScore(today.restingHr, rhrBase);
    // A higher resting HR than baseline is the bad direction.
    weighted += clamp(50 - z * 22, 0, 100) * 0.3;
    weight += 0.3;
    if (z >= 1) drivers.push("Resting HR elevated");
  }
  if (today.sleepHours != null) {
    // 8h+ reads as full; below ~5h drops off sharply.
    weighted += clamp((today.sleepHours / 8) * 100, 0, 100) * 0.25;
    weight += 0.25;
    if (today.sleepHours < 6) drivers.push("Short sleep");
  }

  if (weight === 0) return null;
  return { score: clamp(Math.round(weighted / weight), 0, 100), derived: true, drivers };
}

export function recoveryBand(score) {
  if (score == null) return { key: "none", label: "No data", color: "var(--color-ink-faint)" };
  if (score < 34) return { key: "low", label: "Low", color: "var(--color-bad)" };
  if (score < 67) return { key: "moderate", label: "Moderate", color: "var(--color-warn)" };
  return { key: "high", label: "High", color: "var(--color-good)" };
}

export function recoveryAdvice(score) {
  if (score == null) return "Log sleep, HRV or resting HR to get a recovery read.";
  if (score < 34) return "Your body is still under load. Keep it easy or take the day off.";
  if (score < 67) return "Middling recovery — train as planned, but skip the extra reps.";
  return "You're primed. Good day for the hard session.";
}

/* ---------------- training load ---------------- */

/**
 * Session load using the session-RPE method (Foster): RPE x duration.
 * Falls back to duration alone at a moderate RPE when none was recorded,
 * so an imported Strava activity still contributes something sensible.
 */
export function sessionLoad(activity, rpe) {
  const minutes = activity.durationMin || 0;
  if (!minutes) return 0;
  const effort = rpe != null && Number.isFinite(rpe) ? rpe : 5;
  return Math.round(minutes * effort);
}

/** Daily load totals across a set of ISO dates, oldest first. */
export function dailyLoadSeries(activities, entries, dates) {
  const rpeByDate = new Map(entries.map((e) => [e.date, e.rpe]));
  const totals = new Map();
  for (const a of activities) {
    const load = sessionLoad(a, rpeByDate.get(a.date));
    totals.set(a.date, (totals.get(a.date) || 0) + load);
  }
  return dates.map((d) => ({ date: d, load: totals.get(d) || 0 }));
}

/**
 * Acute:chronic workload ratio — this week's load over the 4-week average.
 * Withheld until there's enough history for the comparison to mean anything;
 * with two sessions logged it produces alarming numbers off no real signal.
 */
export function acwr(activities, entries) {
  const t = todayISO();
  const dates = [];
  for (let i = 27; i >= 0; i--) dates.push(addDays(t, -i));
  const series = dailyLoadSeries(activities, entries, dates);

  const acute = series.slice(-7).reduce((a, b) => a + b.load, 0);
  const chronicWeekly = (series.reduce((a, b) => a + b.load, 0) / 28) * 7;

  const sorted = byDateAsc(activities);
  const historyDays = sorted.length ? diffDays(sorted[0].date, t) + 1 : 0;
  const ready = historyDays >= 14 && chronicWeekly > 0;

  return {
    acute,
    chronic: chronicWeekly,
    ratio: chronicWeekly > 0 ? acute / chronicWeekly : 0,
    ready,
    historyDays,
  };
}

export function acwrVerdict(a) {
  if (!a.ready) {
    return a.historyDays > 0
      ? `Needs ~4 weeks of history · ${a.historyDays}d so far`
      : "Log sessions to build this";
  }
  if (a.ratio > 1.5) return "Ramping fast — consider easing off";
  if (a.ratio < 0.8) return "Load dropping — fine if you're tapering";
  return "In the healthy range";
}

/* ---------------- formatting ---------------- */

export function fmtDuration(min) {
  if (!Number.isFinite(min) || min <= 0) return "—";
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
}

export function fmtPace(secPerKm) {
  if (!Number.isFinite(secPerKm) || secPerKm <= 0) return "—";
  const m = Math.floor(secPerKm / 60);
  const s = Math.round(secPerKm % 60);
  return `${m}:${String(s).padStart(2, "0")}/km`;
}

export function paceFrom(distanceKm, durationMin) {
  if (!distanceKm || !durationMin) return 0;
  return (durationMin * 60) / distanceKm;
}

/** Buckets a load value into the 0-4 intensity ramp used by the calendar. */
export function loadIntensity(load, max) {
  if (!load) return 0;
  const ceiling = max || 600;
  const pct = load / ceiling;
  if (pct < 0.25) return 1;
  if (pct < 0.5) return 2;
  if (pct < 0.75) return 3;
  return 4;
}

export const LOAD_COLORS = [
  "var(--color-load-0)",
  "var(--color-load-1)",
  "var(--color-load-2)",
  "var(--color-load-3)",
  "var(--color-load-4)",
];
