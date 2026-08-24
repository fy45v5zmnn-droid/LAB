import raw from "./plan.json";

/* ============================================================
   The training block. The JSON is the source of truth; this
   module types it and derives the views the UI needs.
   ============================================================ */

export type Sport = "run" | "bike" | "strength" | "mobility" | "rest";

export type SessionType =
  | "run_easy"
  | "long_run"
  | "key_session"
  | "bike"
  | "strength"
  | "mobility"
  | "rest"
  | "race";

export interface PlanSession {
  slot: string;
  type: SessionType;
  sport: Sport;
  title: string;
  km?: number;
  pace?: string;
  tss: number;
  isKey?: boolean;
  isTest?: boolean;
  isRace?: boolean;
  isDressRehearsal?: boolean;
}

export interface PlanDay {
  date: string;
  dow: string;
  sessions: PlanSession[];
  note?: string;
}

export interface WeekTargets {
  runKm: number;
  bikeKm: number;
  strength: number;
  tss: number;
  ctlEnd: number;
  hours: number;
  tsbRaceDay?: number;
}

export interface PlanWeek {
  id: string;
  label: string;
  start: string;
  end: string;
  phase: string;
  focus: string;
  targets: WeekTargets;
  days: PlanDay[];
}

interface PlanShape {
  meta: { title: string; createdAt: string; raceDate: string; totalDays: number; totalWeeks: number };
  athlete: {
    name: string;
    hrMax: number;
    hrRest: number;
    hrThreshold: number;
    vo2max: number;
    vma: string;
    pbs: Record<string, string>;
    startState: Record<string, number>;
  };
  race: {
    name: string;
    date: string;
    startTime: string;
    startLocation: string;
    goalA: { time: string; pace: string; splits: Record<string, string> };
    goalB: { time: string; pace: string };
  };
  paceZones: { id: string; label: string; pace: string; hr: string; color: string }[];
  alerts: { redFlags: string[]; rule: string };
  weeks: PlanWeek[];
  ctlTrajectory: { date: string; ctl: number; atl: number; tsb: number }[];
}

const plan = raw as unknown as PlanShape;

export const { meta, athlete, race, paceZones, alerts, weeks, ctlTrajectory } = plan;

export const sportLabel: Record<Sport, string> = {
  run: "Course",
  bike: "Vélo",
  strength: "Renfo",
  mobility: "Mobilité",
  rest: "Repos",
};

/** CSS custom properties, so colours stay defined in one place. */
export const sportColorVar: Record<Sport, string> = {
  run: "var(--color-sport-run)",
  bike: "var(--color-sport-bike)",
  strength: "var(--color-sport-strength)",
  mobility: "var(--color-sport-rest)",
  rest: "var(--color-sport-rest)",
};

export interface FlatDay {
  week: PlanWeek;
  day: PlanDay;
  index: number;
}

export const flatDays: FlatDay[] = weeks.flatMap((week, wi) =>
  week.days.map((day, di) => ({
    week,
    day,
    index: weeks.slice(0, wi).reduce((n, w) => n + w.days.length, 0) + di,
  })),
);

export const planStart = flatDays[0].day.date;
export const planEnd = flatDays[flatDays.length - 1].day.date;

export const dayByDate = new Map(flatDays.map((f) => [f.day.date, f]));

export function dayTss(day: PlanDay): number {
  return day.sessions.reduce((n, s) => n + (s.tss || 0), 0);
}
export function dayKm(day: PlanDay): number {
  return day.sessions.reduce((n, s) => n + (s.km || 0), 0);
}

/** Nearest in-range day, so the UI always has something to point at. */
export function resolveDay(iso: string): FlatDay {
  if (iso <= planStart) return flatDays[0];
  if (iso >= planEnd) return flatDays[flatDays.length - 1];
  return dayByDate.get(iso) ?? flatDays[0];
}

export function daysToRace(iso: string): number {
  const ms = Date.parse(`${race.date}T00:00:00Z`) - Date.parse(`${iso}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

/** The dominant sport of a day, used to colour the calendar cells. */
export function primarySport(day: PlanDay): Sport {
  if (day.sessions.length === 0) return "rest";
  const byLoad = [...day.sessions].sort((a, b) => (b.tss || 0) - (a.tss || 0));
  return byLoad[0].sport;
}
