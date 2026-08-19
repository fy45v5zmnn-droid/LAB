export type ISODate = string; // "YYYY-MM-DD"

interface BaseEntry {
  id: string;
  date: ISODate;
  note?: string;
}

export interface SleepEntry extends BaseEntry {
  durationMin: number;
  score?: number; // 0-100, vendor sleep score if you have one
  remMin?: number;
  deepMin?: number;
  lightMin?: number;
  awakeMin?: number;
  bedtime?: string; // "HH:mm"
}

export interface HrvEntry extends BaseEntry {
  rmssdMs: number; // HRV, rMSSD in milliseconds
  restingHr?: number;
}

export interface HealthEntry extends BaseEntry {
  weightKg?: number;
  bodyFatPct?: number;
  restingHr?: number;
  spo2Pct?: number;
  bodyTempDeltaC?: number; // deviation from your personal baseline
}

export type RunKind = "easy" | "tempo" | "interval" | "long" | "race" | "recovery";

export interface RunEntry extends BaseEntry {
  distanceKm: number;
  durationMin: number;
  kind: RunKind;
  avgHrBpm?: number;
  elevationM?: number;
  avgPaceSecPerKm?: number; // derived, but can be overridden
}

export interface BikeEntry extends BaseEntry {
  distanceKm: number;
  durationMin: number;
  avgHrBpm?: number;
  elevationM?: number;
  avgPowerW?: number;
}

export interface FeelEntry extends BaseEntry {
  mood: number; // 1-5
  energy: number; // 1-5
  soreness: number; // 1-5 (1 = none, 5 = very sore)
  motivation: number; // 1-5
  stress: number; // 1-5 (1 = calm, 5 = very stressed)
}

export type ImportCategory = "sleep" | "hrv" | "health" | "run" | "bike" | "nutrition" | "other";

export interface ScreenshotImport {
  id: string;
  imageId: string; // key into the IndexedDB image store
  category: ImportCategory;
  label: string;
  date: ISODate;
  note?: string;
  createdAt: number;
  width?: number;
  height?: number;
}

// ---------- Training plan ----------

export type SessionType = "run" | "bike" | "gym" | "rest" | "race";

export interface PlanSession {
  id: string;
  type: SessionType;
  title: string;
  detail?: string; // e.g. "6 x 1000m @ 4:15/km, r=90s jog"
  durationMin?: number;
  distanceKm?: number;
  done?: boolean;
}

export type DayStatus = "planned" | "done" | "partial" | "skipped" | "sick" | "rest";

export type PlanPhase = "base" | "build" | "peak" | "taper" | "race-week" | "race-day";

export interface PlanDay {
  date: ISODate;
  phase: PlanPhase;
  status: DayStatus;
  sessions: PlanSession[];
  longRun?: boolean;
  originalSessions?: PlanSession[]; // snapshot before a sick/skip adjustment, for transparency
  adjustedReason?: string;
}

export interface PlanSettings {
  raceName: string;
  raceDateISO: ISODate;
  goalTimeMin: number; // target half-marathon finish time, in minutes
  longRunWeekday: number; // 0=Sun .. 6=Sat
  planStartISO: ISODate;
  generatedAt: number;
}

// ---------- Nutrition ----------

export interface NutritionTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterMl: number;
}

export interface MealEntry {
  id: string;
  date: ISODate;
  time?: string; // "HH:mm"
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  note?: string;
}

export interface WaterEntry {
  id: string;
  date: ISODate;
  ml: number;
  at: number; // timestamp
}
