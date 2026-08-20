import type { PlanSession } from "./plan";

/* ============================================================
   localStorage helpers — all client-only, guarded for SSR
   ============================================================ */

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function safeGetItem(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function safeSetItem(key: string, value: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore quota errors
  }
}
function safeRemoveItem(key: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}
function keysWithPrefix(prefix: string): string[] {
  if (typeof window === "undefined") return [];
  const out: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(prefix)) out.push(k);
  }
  return out;
}

/* --- editable field overrides -------------------------------------------- */

const OV_KEY = "loadlog:overrides:v1";

export function getOverrides(): Record<string, string> {
  try {
    return JSON.parse(safeGetItem(OV_KEY) || "{}");
  } catch {
    return {};
  }
}
export function setOverride(key: string, value: string) {
  const o = getOverrides();
  o[key] = value;
  safeSetItem(OV_KEY, JSON.stringify(o));
}
export function clearOverrides() {
  safeRemoveItem(OV_KEY);
}

/* --- recovery entries ------------------------------------------------------ */

export interface RecoveryEntry {
  hrv: number | null;
  rhr: number | null;
  sleepH: number | null;
  recovery: number | null;
}
export interface DatedRecovery extends RecoveryEntry {
  date: string;
}

const REC_PREFIX = "loadlog:metrics:";

export function loadRecoveryHistory(): DatedRecovery[] {
  const entries: DatedRecovery[] = [];
  for (const k of keysWithPrefix(REC_PREFIX)) {
    try {
      const raw = safeGetItem(k);
      if (!raw) continue;
      entries.push({ date: k.slice(REC_PREFIX.length), ...(JSON.parse(raw) as RecoveryEntry) });
    } catch {
      // skip malformed entry
    }
  }
  return entries.sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
}
export function saveRecoveryEntry(entry: RecoveryEntry) {
  safeSetItem(REC_PREFIX + todayISO(), JSON.stringify(entry));
}
export function clearRecoveryHistory() {
  keysWithPrefix(REC_PREFIX).forEach(safeRemoveItem);
}

/* --- feedback entries ------------------------------------------------------ */

export interface FeedbackEntry {
  feel: number;
  tags: string[];
  note: string;
}
export interface DatedFeedback extends FeedbackEntry {
  date: string;
}

const FB_PREFIX = "loadlog:feedback:";

export function loadFeedbackHistory(): DatedFeedback[] {
  const entries: DatedFeedback[] = [];
  for (const k of keysWithPrefix(FB_PREFIX)) {
    try {
      const raw = safeGetItem(k);
      if (!raw) continue;
      entries.push({ date: k.slice(FB_PREFIX.length), ...(JSON.parse(raw) as FeedbackEntry) });
    } catch {
      // skip malformed entry
    }
  }
  return entries.sort((a, b) => a.date.localeCompare(b.date));
}
export function saveFeedbackEntry(entry: FeedbackEntry) {
  safeSetItem(FB_PREFIX + todayISO(), JSON.stringify(entry));
}

export const FEEL_OPTS: { v: number; lb: string }[] = [
  { v: 1, lb: "Épuisé" },
  { v: 2, lb: "Fatigué" },
  { v: 3, lb: "Correct" },
  { v: 4, lb: "En forme" },
  { v: 5, lb: "Explosif" },
];
export const FEEL_TAGS = [
  "Jambes lourdes",
  "Douleur articulaire",
  "Manque de sommeil",
  "Stress",
  "Motivation basse",
  "Rien à signaler",
];

const ADAPT_OVERRIDE_KEY = "loadlog:adaptOverride";
export function isAdaptOverridden(): boolean {
  return safeGetItem(ADAPT_OVERRIDE_KEY) === "1";
}
export function setAdaptOverridden() {
  safeSetItem(ADAPT_OVERRIDE_KEY, "1");
}

/* ============================================================
   Adaptive engine
   A simple, transparent heuristic — not a medical/coaching
   model. It only ever softens near-term quality/strength work
   and can always be dismissed from the UI.
   ============================================================ */

export type FatigueLevel = "low" | "moderate" | "high";
export interface FatigueSignal {
  level: FatigueLevel;
  reason: string | null;
  avg?: number;
}

export function computeFatigueSignal(): FatigueSignal {
  const history = loadFeedbackHistory().slice(-2);
  if (history.length === 0) return { level: "low", reason: null };

  let score = 0;
  history.forEach((h) => {
    if (h.feel != null) score += 5 - h.feel;
    if (h.tags?.includes("Jambes lourdes")) score += 1;
    if (h.tags?.includes("Douleur articulaire")) score += 1;
    if (h.tags?.includes("Manque de sommeil")) score += 0.5;
    if (h.tags?.includes("Stress")) score += 0.5;
  });
  score = score / history.length;

  const last = history[history.length - 1];
  let reason: string | null = null;
  if (last.feel <= 2 && (last.tags?.includes("Jambes lourdes") || last.tags?.includes("Douleur articulaire"))) {
    reason = "ressenti bas + douleurs/jambes lourdes signalées";
  } else if (score >= 3) {
    reason = `ressenti moyen ${(5 - score).toFixed(1)}/5 sur tes ${history.length} derniers retours`;
  } else if (score >= 1.5) {
    reason = "légère baisse de forme signalée";
  }

  const level: FatigueLevel = score >= 3 ? "high" : score >= 1.5 ? "moderate" : "low";
  return { level, reason, avg: score };
}

function classifySession(s: PlanSession): "protected" | "strength" | "quality" | "long" | "easy" {
  // The race, the benchmark 10k and full rest days are never touched — those
  // are the fixed points the whole block is built around.
  if (s.isRace || s.isTest || s.type === "race" || s.type === "rest" || s.type === "mobility") return "protected";
  if (s.type === "strength") return "strength";
  if (s.type === "key_session" || s.isKey) return "quality";
  if (s.type === "long_run") return "long";
  return "easy";
}

export interface AdaptedSession extends PlanSession {
  adapted?: boolean;
  reason?: string;
}

export function adaptSession(s: PlanSession, level: FatigueLevel): AdaptedSession {
  const kind = classifySession(s);
  if (kind === "protected") return s;

  if (kind === "strength") {
    if (level === "high")
      return {
        ...s,
        type: "rest",
        sport: "rest",
        title: "Repos — renfo suspendu",
        km: undefined,
        pace: undefined,
        tss: 0,
        adapted: true,
        reason: "Renfo suspendu — fatigue élevée détectée sur tes derniers retours.",
      };
    if (level === "moderate")
      return { ...s, adapted: true, reason: "Renfo maintenu, mais reste en écoute des sensations." };
    return s;
  }
  if (kind === "quality") {
    if (level === "high")
      return {
        ...s,
        type: "run_easy",
        title: "Footing facile — séance qualité reportée",
        pace: "4:45-5:05",
        km: s.km ? Math.round(s.km * 0.6) : undefined,
        tss: Math.round(s.tss * 0.45),
        isKey: false,
        adapted: true,
        reason:
          "Séance qualité remplacée par du footing. La règle du plan : 2 feux rouges sur 4 et la séance qualité de la semaine saute.",
      };
    if (level === "moderate")
      return { ...s, adapted: true, reason: "Séance maintenue — coupe une répétition si l'allure ne vient pas toute seule." };
    return s;
  }
  if (kind === "long") {
    if (level === "high")
      return {
        ...s,
        title: s.title.replace(/ dont .*/, "") + " — version allégée, sans fractions",
        pace: "4:30-4:50",
        km: s.km ? Math.round(s.km * 0.75) : undefined,
        tss: Math.round(s.tss * 0.7),
        adapted: true,
        reason: "Sortie longue raccourcie et sans allure — fatigue élevée.",
      };
    if (level === "moderate")
      return { ...s, adapted: true, reason: "Sortie longue maintenue, bascule en Z1-2 si le cœur dérive." };
    return s;
  }
  if (level === "high")
    return {
      ...s,
      adapted: true,
      reason:
        s.sport === "bike"
          ? "Sortie vélo déjà en endurance — reste en Z1 et écourte si les jambes ne suivent pas."
          : "Footing déjà facile — raccourcis-le si besoin.",
    };
  return s;
}

export interface AdaptWindow extends FatigueSignal {
  from: number;
  to: number;
}

export function adaptWindowFor(todayGlobalIndex: number): AdaptWindow {
  const sig = computeFatigueSignal();
  const horizon = sig.level === "high" ? 3 : sig.level === "moderate" ? 2 : 0;
  return { ...sig, from: todayGlobalIndex, to: todayGlobalIndex + horizon };
}
