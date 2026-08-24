import raw from "./plan.json";

/* ============================================================
   Types for the Semi de Lausanne plan.
   The JSON is the single source of truth — this module only
   types it and derives the views the UI needs.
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
  meta: { title: string; createdAt: string; raceDate: string; totalDays: number; totalWeeks: number; language: string };
  athlete: {
    name: string;
    age: number;
    weightKg: number;
    heightCm: number;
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
    finishLocation: string;
    profile: string;
    note: string;
    goalA: { time: string; pace: string; splits: Record<string, string> };
    goalB: { time: string; pace: string; splits: Record<string, string> };
    targetOnRaceDay: { ctl: number; atl: number; tsb: number };
    fuelingKm: number[];
    caffeineMg: number;
    caffeineTimingMin: number;
    dstNote: string;
    tsbPreRace: number;
  };
  paceZones: { id: string; label: string; pace: string; hr: string; color: string }[];
  kpiRings: { id: string; label: string; unit: string; target: number; range?: number[]; color: string }[];
  alerts: { redFlags: string[]; rule: string };
  nutritionTargets: {
    bigDay: { carbsG: number; proteinG: number; fatG: number; kcal: number };
    easyDay: { carbsG: number; proteinG: number; fatG: number; kcal: number };
    restDay: { carbsG: number; proteinG: number; fatG: number; kcal: number };
    intraCarbsPerHour: { quality: number; longRunFromS4: number };
    postSession: { carbsG: number; proteinG: number; windowMin: number };
    carbLoad: { days: string[]; carbsG: number };
  };
  weeks: PlanWeek[];
  benchmarkGrid: { date: string; event: string; thresholds: { max: string; verdict: string; halfGoal: string; pace: string }[] };
  ctlTrajectory: { date: string; ctl: number; atl: number; tsb: number }[];
}

export const plan = raw as unknown as PlanShape;

export const { meta, athlete, race, paceZones, kpiRings, alerts, nutritionTargets, weeks, benchmarkGrid, ctlTrajectory } = plan;

/* ============================================================
   Sport identity — one locked accent (the race + all chrome),
   plus a three-hue categorical set for the only place sports
   are genuinely compared. Validated all-pairs on dark.
   ============================================================ */

export const sportColor: Record<Sport, string> = {
  run: "#199e70",
  bike: "#9085e9",
  strength: "#d95926",
  mobility: "#6b7688",
  rest: "#6b7688",
};

export const sportLabel: Record<Sport, string> = {
  run: "Course",
  bike: "Vélo",
  strength: "Renfo",
  mobility: "Mobilité",
  rest: "Repos",
};

/** Phase families, used for the block chips and the load overview. */
export type PhaseTone = "transition" | "reabsorption" | "test" | "specific" | "assimilation" | "taper" | "race";

export function phaseTone(week: PlanWeek): PhaseTone {
  const p = week.phase.toLowerCase();
  if (p.includes("transition")) return "transition";
  if (p.includes("réabsorption")) return "reabsorption";
  if (p.includes("test")) return "test";
  if (p.includes("assimilation")) return "assimilation";
  if (p.includes("course")) return "race";
  if (p.includes("affûtage")) return "taper";
  return "specific";
}

export const phaseToneColor: Record<PhaseTone, string> = {
  transition: "#6b7688",
  reabsorption: "#9085e9",
  test: "#c98500",
  specific: "#199e70",
  assimilation: "#3987e5",
  taper: "#d95926",
  race: "#5cc8ff",
};

export const phaseToneLabel: Record<PhaseTone, string> = {
  transition: "Transition",
  reabsorption: "Réabsorption",
  test: "Test",
  specific: "Spécifique",
  assimilation: "Assimilation",
  taper: "Affûtage",
  race: "Course",
};

/* ============================================================
   Derived views
   ============================================================ */

export interface FlatDay {
  week: PlanWeek;
  day: PlanDay;
  index: number;
}

export const flatDays: FlatDay[] = [];
weeks.forEach((week) => {
  week.days.forEach((day) => {
    flatDays.push({ week, day, index: flatDays.length });
  });
});

export const planStart = flatDays[0].day.date;
export const planEnd = flatDays[flatDays.length - 1].day.date;

/** Total planned load for a day, in TSS. */
export function dayTss(day: PlanDay): number {
  return day.sessions.reduce((sum, s) => sum + (s.tss || 0), 0);
}
/** Total planned running distance for a day, in km. */
export function dayKm(day: PlanDay): number {
  return day.sessions.reduce((sum, s) => sum + (s.km || 0), 0);
}

/**
 * Index of `iso` in the plan, or the nearest edge when the date sits
 * outside the block — so the UI always has a day to point at.
 */
export function dayIndexFor(iso: string): number {
  if (iso <= planStart) return 0;
  if (iso >= planEnd) return flatDays.length - 1;
  const exact = flatDays.findIndex((f) => f.day.date === iso);
  return exact === -1 ? 0 : exact;
}

/** Whole days from `iso` to race day. Negative once the race has passed. */
export function daysToRace(iso: string): number {
  const ms = Date.parse(race.date + "T00:00:00Z") - Date.parse(iso + "T00:00:00Z");
  return Math.round(ms / 86_400_000);
}

const MONTHS_FR = ["janv", "févr", "mars", "avr", "mai", "juin", "juil", "août", "sept", "oct", "nov", "déc"];

/** "2026-10-25" -> "25 oct" */
export function shortDate(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${parseInt(d, 10)} ${MONTHS_FR[parseInt(m, 10) - 1]}`;
}

/** "Semaine 5 · 21 sept → 27 sept" */
export function weekRange(week: PlanWeek): string {
  return `${shortDate(week.start)} → ${shortDate(week.end)}`;
}

/** Sessions that carry a pace/quality intent, used for "séances clés" counts. */
export function keySessions(week: PlanWeek): PlanSession[] {
  return week.days.flatMap((d) => d.sessions).filter((s) => s.isKey);
}

/** CSS custom properties, so a consumer's own theme owns the actual hues. */
export const sportColorVar: Record<Sport, string> = {
  run: "var(--lab-run)",
  bike: "var(--lab-bike)",
  strength: "var(--lab-strength)",
  mobility: "var(--lab-rest)",
  rest: "var(--lab-rest)",
};

export const dayByDate: Map<string, FlatDay> = new Map(flatDays.map((f) => [f.day.date, f]));

/** Nearest in-range day, so the UI always has something to point at. */
export function resolveDay(iso: string): FlatDay {
  if (iso <= planStart) return flatDays[0];
  if (iso >= planEnd) return flatDays[flatDays.length - 1];
  return dayByDate.get(iso) ?? flatDays[0];
}

/** The heaviest session's sport — what a calendar cell should be coloured by. */
export function primarySport(day: PlanDay): Sport {
  if (day.sessions.length === 0) return "rest";
  return [...day.sessions].sort((a, b) => (b.tss || 0) - (a.tss || 0))[0].sport;
}
