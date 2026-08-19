export type Sport = "running" | "cycling" | "strength";

export const sportMeta: Record<Sport, { label: string; color: string; unit: "distance" | "none" }> = {
  running: { label: "Running", color: "var(--cad-run)", unit: "distance" },
  cycling: { label: "Cycling", color: "var(--cad-cycle)", unit: "distance" },
  strength: { label: "Strength", color: "var(--cad-strength)", unit: "none" },
};

export interface DailyMetric {
  date: string;
  hrv: number;
  rhr: number;
  recovery: number;
  sleepH: number;
}

// 14 days of trailing data, ending today. Organic variation, not a smooth curve.
export const dailyMetrics: DailyMetric[] = [
  { date: "Aug 6", hrv: 58, rhr: 46, recovery: 71, sleepH: 7.1 },
  { date: "Aug 7", hrv: 61, rhr: 45, recovery: 76, sleepH: 6.8 },
  { date: "Aug 8", hrv: 55, rhr: 47, recovery: 68, sleepH: 7.4 },
  { date: "Aug 9", hrv: 64, rhr: 44, recovery: 82, sleepH: 7.9 },
  { date: "Aug 10", hrv: 59, rhr: 46, recovery: 74, sleepH: 7.2 },
  { date: "Aug 11", hrv: 67, rhr: 43, recovery: 88, sleepH: 8.1 },
  { date: "Aug 12", hrv: 62, rhr: 45, recovery: 79, sleepH: 7.5 },
  { date: "Aug 13", hrv: 49, rhr: 49, recovery: 52, sleepH: 6.1 },
  { date: "Aug 14", hrv: 53, rhr: 48, recovery: 61, sleepH: 6.6 },
  { date: "Aug 15", hrv: 60, rhr: 45, recovery: 75, sleepH: 7.3 },
  { date: "Aug 16", hrv: 65, rhr: 44, recovery: 85, sleepH: 7.8 },
  { date: "Aug 17", hrv: 58, rhr: 46, recovery: 72, sleepH: 7.0 },
  { date: "Aug 18", hrv: 63, rhr: 44, recovery: 80, sleepH: 7.6 },
  { date: "Aug 19", hrv: 61, rhr: 45, recovery: 77, sleepH: 7.4 },
];

export const today = dailyMetrics[dailyMetrics.length - 1];

export interface Session {
  date: string;
  sport: Sport;
  title: string;
  durationMin: number;
  distanceKm?: number;
  avgHr: number;
  maxHr: number;
  calories: number;
  detail?: string;
}

export const sessions: Session[] = [
  { date: "Aug 19", sport: "running", title: "Easy run", durationMin: 42, distanceKm: 8.2, avgHr: 138, maxHr: 152, calories: 412 },
  { date: "Aug 18", sport: "strength", title: "Lower body + core", durationMin: 48, avgHr: 121, maxHr: 149, calories: 380 },
  { date: "Aug 17", sport: "cycling", title: "Zone 2 endurance ride", durationMin: 128, distanceKm: 62, avgHr: 142, maxHr: 161, calories: 1240 },
  { date: "Aug 16", sport: "running", title: "6x800m repeats", durationMin: 47, distanceKm: 9.4, avgHr: 161, maxHr: 178, calories: 520, detail: "5:20/km avg, 2:30 recovery jog between reps" },
  { date: "Aug 14", sport: "running", title: "Long run, marathon-pace blocks", durationMin: 142, distanceKm: 28, avgHr: 151, maxHr: 169, calories: 1680, detail: "3x5km @ 4:35/km inside a Z2 long run" },
  { date: "Aug 13", sport: "cycling", title: "Recovery ride", durationMin: 58, distanceKm: 24, avgHr: 118, maxHr: 134, calories: 410 },
  { date: "Aug 11", sport: "strength", title: "Upper body", durationMin: 40, avgHr: 112, maxHr: 138, calories: 290 },
  { date: "Aug 10", sport: "running", title: "Threshold tempo", durationMin: 54, distanceKm: 12, avgHr: 158, maxHr: 172, calories: 640, detail: "12km continuous @ 4:32/km" },
  { date: "Aug 8", sport: "cycling", title: "Hill repeats", durationMin: 102, distanceKm: 45, avgHr: 149, maxHr: 174, calories: 980 },
  { date: "Aug 7", sport: "running", title: "Long run", durationMin: 161, distanceKm: 32.4, avgHr: 148, maxHr: 165, calories: 1890, detail: "Peak long run of the block" },
];

export const sportSplit: { sport: Sport; minutes: number }[] = [
  { sport: "running", minutes: 526 },
  { sport: "cycling", minutes: 288 },
  { sport: "strength", minutes: 88 },
];

export const maxEfforts = [
  { label: "Max heart rate", value: "191", unit: "bpm", context: "6x800m repeats, Aug 16" },
  { label: "Est. VO2max", value: "57.4", unit: "ml/kg/min", context: "from recent threshold pace" },
  { label: "Longest run", value: "32.4", unit: "km", context: "Aug 7 long run" },
  { label: "Best 10K", value: "41:12", unit: "", context: "Threshold tempo, spring block" },
];
