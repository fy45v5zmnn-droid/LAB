export type SessionType = "run" | "bike" | "gym" | "rest" | "race";

export interface Session {
  type: SessionType;
  name: string;
  meta: string;
  detail?: string;
  steps?: string[];
  fixed?: boolean;
  actual?: string;
}

export interface DayPlan {
  d: string;
  today?: boolean;
  dur: number;
  sessions: Session[];
}

export type PhaseClass = "construction" | "recuperation" | "pic" | "affutage" | "course";

export interface Week {
  id: number;
  label: string;
  phase: string;
  phaseClass: PhaseClass;
  days: DayPlan[];
}

export const colorHex: Record<SessionType, string> = {
  run: "#4ee0a0",
  bike: "#b39bff",
  gym: "#ffb454",
  rest: "#57637a",
  race: "#ff6a6a",
};

export const icons: Record<SessionType, string> = {
  run: "🏃",
  bike: "🚴",
  gym: "🏋️",
  rest: "😴",
  race: "🏁",
};

export const phaseColor: Record<PhaseClass, string> = {
  construction: "#4ee0a0",
  recuperation: "#b39bff",
  pic: "#ff8fa8",
  affutage: "#ffd23f",
  course: "#ff6a6a",
};

export const weeks: Week[] = [
  { id: 1, label: "17–23 août", phase: "En cours", phaseClass: "construction", days: [
      { d: "LUN 17", today: true, dur: 60, sessions: [
          { type: "gym", name: "Force-Hypertrophie 2", meta: "16 sets · 4 exercices", actual: "✅ réalisé — 1:04:22 · 34 hrTSS" },
          { type: "run", name: "Footing", meta: "1:00:00 · fixed", fixed: true, actual: "✅ réalisé — 1:03:28 · 13.0km · 64 TSS" },
        ] },
      { d: "MAR 18", dur: 199, sessions: [
          { type: "run", name: "2×(8×1′ r=1′) R=3′", meta: "1:19:00 · 87 TSS",
            detail: "1′ @ 3'05 et r = 1′ @ 3'45",
            steps: ["Échauffement — 25min @3-5 RPE", "Bloc 1 — 8×(1min dur @8-10 RPE / 1min facile @3-5 RPE)", "Récup — 2min @3-5 RPE", "Bloc 2 — 8×(1min dur @8-10 RPE / 1min facile @5-7 RPE)", "Retour au calme — 20min @3-5 RPE"] },
          { type: "bike", name: "Bike", meta: "2:00:00" },
        ] },
      { d: "MER 19", dur: 150, sessions: [{ type: "bike", name: "Bike", meta: "2:30:00" }] },
      { d: "JEU 20", dur: 50, sessions: [{ type: "run", name: "Footing", meta: "0:50:00 · 50 TSS" }] },
      { d: "VEN 21", dur: 60, sessions: [{ type: "run", name: "Footing", meta: "1:00:00 · 60 TSS" }] },
      { d: "SAM 22", dur: 90, sessions: [{ type: "run", name: "2×20′", meta: "1:30:00 · 85 TSS",
          detail: "@ 3'15-20",
          steps: ["Échauffement — 20min @1-5 RPE", "Bloc — 2×(20min dur @1-10 RPE / 5min facile @1-7 RPE)", "Récup — 20min @1-7 RPE"] }] },
      { d: "DIM 23", dur: 210, sessions: [{ type: "bike", name: "Long bike", meta: "3–4h" }] },
  ] },
  { id: 2, label: "24–30 août", phase: "À venir", phaseClass: "construction", days: [
      { d: "LUN 24", dur: 50, sessions: [
          { type: "run", name: "Footing", meta: "0:50:00 · 50 TSS" },
          { type: "gym", name: "Force-Hypertrophie 1", meta: "16 sets · 4 exercices" },
        ] },
      { d: "MAR 25", dur: 247, sessions: [
          { type: "run", name: "Footing", meta: "0:50:00 · 50 TSS" },
          { type: "run", name: "4×(4′ r=4′)", meta: "1:17:00 · 71 TSS",
            detail: "@ 3'05/3'10",
            steps: ["Échauffement — 25min @3-5 RPE", "Bloc — 4×(4min dur @8-10 RPE / 4min facile @1-3 RPE)", "Retour au calme — 20min @1-3 RPE"] },
          { type: "bike", name: "Bike", meta: "2:00:00" },
        ] },
      { d: "MER 26", dur: 210, sessions: [
          { type: "run", name: "Footing", meta: "1:00:00 · 60 TSS" },
          { type: "bike", name: "Bike", meta: "2:30:00" },
        ] },
      { d: "JEU 27", dur: 60, sessions: [{ type: "run", name: "Footing", meta: "1:00:00 · 60 TSS" }] },
      { d: "VEN 28", dur: 50, sessions: [{ type: "run", name: "Footing", meta: "0:50:00 · 50 TSS" }] },
      { d: "SAM 29", dur: 236, sessions: [
          { type: "run", name: "2×(16×15″ r=15″) R=5′", meta: "0:56:00 · 59 TSS",
            detail: "VO2max → 15″ à 3'05/km, r = 3'40/km",
            steps: ["Échauffement — 20min @3-4 RPE", "Bloc 1 — 16×(15s dur @8-9 RPE / 15s actif @6-7 RPE)", "Récup — 5min @2-3 RPE", "Bloc 2 — 16×(15s dur @8-9 RPE / 15s actif @6-7 RPE)", "Retour au calme — 15min @3-4 RPE"] },
          { type: "bike", name: "Bike", meta: "3:00:00" },
        ] },
      { d: "DIM 30", dur: 180, sessions: [{ type: "run", name: "20k endurance", meta: "20.0 km",
          detail: "Z2, inclure 3×2km @3'10, r=10min au milieu" }] },
  ] },
  { id: 3, label: "31 août – 6 sept", phase: "Construction spécifique", phaseClass: "construction", days: [
      { d: "LUN 31", dur: 80, sessions: [
          { type: "gym", name: "Renfo course", meta: "Gainage / hanche · 30min" },
          { type: "run", name: "Footing", meta: "50′" },
        ] },
      { d: "MAR 1", dur: 75, sessions: [{ type: "run", name: "Seuil 3×10′", meta: "≈1h15", detail: "3×10′ @3'18-3'20, r=2′" }] },
      { d: "MER 2", dur: 115, sessions: [
          { type: "run", name: "Footing", meta: "70′" },
          { type: "bike", name: "Vélo récup", meta: "45′" },
        ] },
      { d: "JEU 3", dur: 80, sessions: [
          { type: "run", name: "Footing", meta: "55′" },
          { type: "gym", name: "Renfo course", meta: "Gainage / hanche · 25min" },
        ] },
      { d: "VEN 4", dur: 50, sessions: [{ type: "run", name: "Footing + lignes droites", meta: "50′", detail: "6×80m accélérations en fin de sortie" }] },
      { d: "SAM 5", dur: 45, sessions: [{ type: "run", name: "Footing", meta: "45′" }] },
      { d: "DIM 6", dur: 105, sessions: [{ type: "run", name: "Sortie longue", meta: "≈1h45", detail: "24km, inclut 3×3km @3'14-3'16 allure semi, r=2′ trot" }] },
  ] },
  { id: 4, label: "7–13 sept", phase: "Construction spécifique", phaseClass: "construction", days: [
      { d: "LUN 7", dur: 85, sessions: [
          { type: "gym", name: "Renfo course", meta: "Gainage / hanche · 30min" },
          { type: "run", name: "Footing", meta: "55′" },
        ] },
      { d: "MAR 8", dur: 70, sessions: [{ type: "run", name: "VO2max 5×1000m", meta: "≈1h10", detail: "5×1000m @3'05-3'08, r=2′ trot" }] },
      { d: "MER 9", dur: 120, sessions: [
          { type: "run", name: "Footing", meta: "75′" },
          { type: "bike", name: "Vélo récup", meta: "45′" },
        ] },
      { d: "JEU 10", dur: 85, sessions: [
          { type: "run", name: "Footing", meta: "60′" },
          { type: "gym", name: "Renfo course", meta: "Gainage / hanche · 25min" },
        ] },
      { d: "VEN 11", dur: 55, sessions: [{ type: "run", name: "Footing + lignes droites", meta: "55′" }] },
      { d: "SAM 12", dur: 60, sessions: [{ type: "run", name: "Footing moyen", meta: "60′" }] },
      { d: "DIM 13", dur: 115, sessions: [{ type: "run", name: "Sortie longue", meta: "≈1h55", detail: "26km, inclut 4×3km @3'13-3'15, r=90″" }] },
  ] },
  { id: 5, label: "14–20 sept", phase: "Récupération", phaseClass: "recuperation", days: [
      { d: "LUN 14", dur: 60, sessions: [
          { type: "gym", name: "Renfo léger", meta: "20min" },
          { type: "run", name: "Footing", meta: "40′" },
        ] },
      { d: "MAR 15", dur: 60, sessions: [{ type: "run", name: "Seuil 2×15′", meta: "≈1h", detail: "2×15′ @3'20, r=3′" }] },
      { d: "MER 16", dur: 50, sessions: [{ type: "run", name: "Footing", meta: "50′" }] },
      { d: "JEU 17", dur: 45, sessions: [{ type: "run", name: "Footing", meta: "45′" }] },
      { d: "VEN 18", dur: 30, sessions: [{ type: "run", name: "Footing très facile", meta: "30′" }] },
      { d: "SAM 19", dur: 50, sessions: [{ type: "run", name: "Footing", meta: "50′" }] },
      { d: "DIM 20", dur: 80, sessions: [{ type: "run", name: "Sortie longue facile", meta: "≈1h20", detail: "18km facile, pas de rythme" }] },
  ] },
  { id: 6, label: "21–27 sept", phase: "Pic spécifique", phaseClass: "pic", days: [
      { d: "LUN 21", dur: 85, sessions: [
          { type: "gym", name: "Renfo course", meta: "Gainage / hanche · 30min" },
          { type: "run", name: "Footing", meta: "55′" },
        ] },
      { d: "MAR 22", dur: 75, sessions: [{ type: "run", name: "VO2max 6×1000m", meta: "≈1h15", detail: "6×1000m @3'03-3'06, r=90″ trot" }] },
      { d: "MER 23", dur: 65, sessions: [{ type: "run", name: "Footing", meta: "65′" }] },
      { d: "JEU 24", dur: 80, sessions: [
          { type: "run", name: "Footing", meta: "55′" },
          { type: "gym", name: "Renfo course", meta: "Gainage / hanche · 25min" },
        ] },
      { d: "VEN 25", dur: 50, sessions: [{ type: "run", name: "Footing + lignes droites", meta: "50′" }] },
      { d: "SAM 26", dur: 85, sessions: [{ type: "run", name: "Seuil long 2×20′", meta: "≈1h25", detail: "2×20′ @3'16-3'18, r=3′" }] },
      { d: "DIM 27", dur: 125, sessions: [{ type: "run", name: "Sortie longue", meta: "≈2h05", detail: "28km, inclut 5×3km @3'12-3'14, r=90″" }] },
  ] },
  { id: 7, label: "28 sept – 4 oct", phase: "Pic spécifique", phaseClass: "pic", days: [
      { d: "LUN 28", dur: 80, sessions: [
          { type: "gym", name: "Renfo course", meta: "Gainage / hanche · 30min" },
          { type: "run", name: "Footing", meta: "50′" },
        ] },
      { d: "MAR 29", dur: 80, sessions: [{ type: "run", name: "Allure spécifique 3×4km", meta: "≈1h20", detail: "3×4km @3'13-3'15 (allure objectif semi), r=2′" }] },
      { d: "MER 30", dur: 60, sessions: [{ type: "run", name: "Footing", meta: "60′" }] },
      { d: "JEU 1", dur: 50, sessions: [{ type: "run", name: "Footing + lignes droites", meta: "50′" }] },
      { d: "VEN 2", dur: 35, sessions: [{ type: "run", name: "Footing très facile", meta: "35′" }] },
      { d: "SAM 3", dur: 45, sessions: [{ type: "run", name: "Test 10km chrono", meta: "Effort maximal", detail: "10km chrono à fond — calibrage allure course" }] },
      { d: "DIM 4", dur: 100, sessions: [{ type: "run", name: "Sortie longue facile", meta: "≈1h40", detail: "22km facile, récupération post-test" }] },
  ] },
  { id: 8, label: "5–11 oct", phase: "Affûtage", phaseClass: "affutage", days: [
      { d: "LUN 5", dur: 65, sessions: [
          { type: "gym", name: "Renfo léger", meta: "20min" },
          { type: "run", name: "Footing", meta: "45′" },
        ] },
      { d: "MAR 6", dur: 60, sessions: [{ type: "run", name: "Seuil 2×12′", meta: "≈1h", detail: "2×12′ @3'15-3'18, r=3′" }] },
      { d: "MER 7", dur: 55, sessions: [{ type: "run", name: "Footing", meta: "55′" }] },
      { d: "JEU 8", dur: 45, sessions: [{ type: "run", name: "Footing", meta: "45′" }] },
      { d: "VEN 9", dur: 40, sessions: [{ type: "run", name: "Footing + lignes droites", meta: "40′" }] },
      { d: "SAM 10", dur: 50, sessions: [{ type: "run", name: "Allure spécifique 2×3km", meta: "≈50′", detail: "2×3km @3'13-3'15, r=2′" }] },
      { d: "DIM 11", dur: 80, sessions: [{ type: "run", name: "Sortie longue", meta: "≈1h20", detail: "18km facile" }] },
  ] },
  { id: 9, label: "12–18 oct", phase: "Affûtage profond", phaseClass: "affutage", days: [
      { d: "LUN 12", dur: 35, sessions: [{ type: "run", name: "Footing très facile", meta: "35′" }] },
      { d: "MAR 13", dur: 50, sessions: [{ type: "run", name: "Rappel allure 4×1.5km", meta: "≈50′", detail: "4×1.5km @3'13-3'15, r=90″" }] },
      { d: "MER 14", dur: 40, sessions: [{ type: "run", name: "Footing", meta: "40′" }] },
      { d: "JEU 15", dur: 25, sessions: [{ type: "run", name: "Footing très facile", meta: "25′" }] },
      { d: "VEN 16", dur: 35, sessions: [{ type: "run", name: "Footing + lignes droites", meta: "35′" }] },
      { d: "SAM 17", dur: 30, sessions: [{ type: "run", name: "Footing facile court", meta: "30′" }] },
      { d: "DIM 18", dur: 65, sessions: [{ type: "run", name: "Sortie moyenne", meta: "≈1h05", detail: "14km facile + 2km finale @3'14" }] },
  ] },
  { id: 10, label: "19–25 oct", phase: "Semaine de course", phaseClass: "course", days: [
      { d: "LUN 19", dur: 30, sessions: [{ type: "run", name: "Footing très facile", meta: "30′" }] },
      { d: "MAR 20", dur: 30, sessions: [{ type: "run", name: "Activation", meta: "≈30′", detail: "20′ facile + 4×200m allure 5km, r=2′" }] },
      { d: "MER 21", dur: 30, sessions: [{ type: "run", name: "Footing", meta: "30′" }] },
      { d: "JEU 22", dur: 2, sessions: [{ type: "rest", name: "Repos complet", meta: "" }] },
      { d: "VEN 23", dur: 25, sessions: [{ type: "run", name: "Footing très facile + lignes droites", meta: "25′" }] },
      { d: "SAM 24", dur: 20, sessions: [{ type: "run", name: "Décrassage", meta: "≈20′", detail: "15′ très facile + 3×100m" }] },
      { d: "DIM 25", dur: 68, sessions: [{ type: "race", name: "🏁 Semi de Lausanne", meta: "Objectif < 1:07:59 (3'13/km)" }] },
  ] },
];

export interface FlatDay {
  week: Week;
  day: DayPlan;
  globalIndex: number;
}

export const flatDays: FlatDay[] = [];
weeks.forEach((week) => {
  week.days.forEach((day) => {
    flatDays.push({ week, day, globalIndex: flatDays.length });
  });
});

export const todayGlobalIndex = flatDays.findIndex((f) => f.day.today);
