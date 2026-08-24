/* ============================================================
   localStorage persistence.

   Everything is namespaced under `loadlog:` and every read is
   defensive: a private window, cleared site data, or a browser
   that throws on storage access must not break the app.
   ============================================================ */

const NS = "loadlog:v2:";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(NS + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(NS + key, JSON.stringify(value));
  } catch {
    // Quota or blocked storage — the in-memory state still stands for
    // this session, so there is nothing useful to surface here.
  }
}

function remove(key: string): void {
  try {
    window.localStorage.removeItem(NS + key);
  } catch {
    /* ignore */
  }
}

/* --- daily subjective / recovery entries --------------------------------- */

export interface DayEntry {
  /** ISO day, e.g. "2026-08-20". Also the map key. */
  date: string;
  /** 0-100 recovery score. */
  recovery?: number;
  /** Hours slept. */
  sleep?: number;
  /** Heart-rate variability, ms. */
  hrv?: number;
  /** Resting heart rate, bpm. */
  rhr?: number;
  /** Session RPE, 1-10. */
  rpe?: number;
  /** Whether the planned session was completed. */
  completed?: boolean;
  notes?: string;
}

export type EntryMap = Record<string, DayEntry>;

const ENTRIES_KEY = "entries";

export function loadEntries(): EntryMap {
  return read<EntryMap>(ENTRIES_KEY, {});
}

export function saveEntry(entry: DayEntry): EntryMap {
  const all = loadEntries();
  // Undefined fields would serialise away; merging keeps prior values
  // for anything the form left blank.
  all[entry.date] = { ...all[entry.date], ...entry, date: entry.date };
  write(ENTRIES_KEY, all);
  return all;
}

export function deleteEntry(date: string): EntryMap {
  const all = loadEntries();
  delete all[date];
  write(ENTRIES_KEY, all);
  return all;
}

export function clearEntries(): void {
  remove(ENTRIES_KEY);
}

/** Entries sorted oldest → newest. */
export function entriesList(map: EntryMap): DayEntry[] {
  return Object.values(map).sort((a, b) => a.date.localeCompare(b.date));
}

/* --- Strava tokens -------------------------------------------------------- */

export interface StravaTokens {
  accessToken: string;
  refreshToken?: string;
  /** Unix seconds. */
  expiresAt?: number;
  athleteName?: string;
}

const STRAVA_KEY = "strava";

export function loadStravaTokens(): StravaTokens | null {
  return read<StravaTokens | null>(STRAVA_KEY, null);
}
export function saveStravaTokens(t: StravaTokens): void {
  write(STRAVA_KEY, t);
}
export function clearStravaTokens(): void {
  remove(STRAVA_KEY);
}

/* --- cached Strava activities -------------------------------------------- */

export interface Activity {
  id: number;
  name: string;
  /** Strava sport type, e.g. "Run", "Ride", "WeightTraining". */
  type: string;
  startDate: string;
  distanceKm: number;
  movingSeconds: number;
  elevationM: number;
  averageHr?: number;
  sufferScore?: number;
}

const ACTIVITIES_KEY = "activities";

export function loadActivities(): Activity[] {
  return read<Activity[]>(ACTIVITIES_KEY, []);
}
export function saveActivities(list: Activity[]): void {
  write(ACTIVITIES_KEY, list);
}
export function clearActivities(): void {
  remove(ACTIVITIES_KEY);
}
