// Precise, source-grounded explanations for every metric the Lab tracks, plus
// the small calculations that turn raw entries into readiness/training signals.
// Keep language accurate over punchy — this is what the info tooltips show.

export interface MetricInfo {
  label: string;
  unit: string;
  whatItIs: string;
  whyItMatters: string;
  howToRead: string;
}

export const METRIC_INFO: Record<string, MetricInfo> = {
  hrv: {
    label: "Heart Rate Variability (rMSSD)",
    unit: "ms",
    whatItIs:
      "The variation in time between consecutive heartbeats (R-R intervals), measured here as rMSSD — the root mean square of successive differences. It reflects the balance between your sympathetic (\"fight or flight\") and parasympathetic (\"rest and digest\") nervous systems.",
    whyItMatters:
      "Higher HRV generally means stronger parasympathetic activity and better recovery capacity. A drop well below your own baseline is one of the earlier signals of accumulated fatigue, poor sleep, illness onset, dehydration, alcohol, or psychological stress — often before you feel it subjectively.",
    howToRead:
      "HRV is highly individual (a healthy range can span ~15-150ms depending on the person, age and device) — never compare your number to someone else's. Compare it to your own 7-day and 28-day rolling average instead; a reading more than ~1 standard deviation below your baseline is worth a lighter day.",
  },
  restingHr: {
    label: "Resting Heart Rate",
    unit: "bpm",
    whatItIs:
      "Your heart rate at complete rest, most accurate when measured lying down immediately after waking, before you sit up or check your phone.",
    whyItMatters:
      "One of the most reliable early-warning signals in endurance training. A sustained rise of ~5-7 bpm or more above your personal baseline commonly precedes overreaching, illness, heat stress, dehydration, or poor recovery by a day or two.",
    howToRead:
      "Track the trend, not the single reading — daily noise of 2-3 bpm is normal. A well-trained aerobic base typically lowers RHR over months as stroke volume improves.",
  },
  sleepDuration: {
    label: "Sleep Duration",
    unit: "h:mm",
    whatItIs: "Total time actually asleep, distinct from time spent in bed.",
    whyItMatters:
      "Sleep is when the majority of training adaptation happens: muscle protein synthesis, glycogen replenishment, and growth hormone release are all sleep-dependent. Endurance athletes generally need 7-9 hours; heavier training blocks push that toward the top of the range.",
    howToRead:
      "Consistency matters almost as much as total hours — a stable sleep/wake window improves sleep quality more than occasional long catch-up nights.",
  },
  sleepStages: {
    label: "Sleep Stages",
    unit: "%",
    whatItIs:
      "Light sleep is the transition/majority stage where memory consolidation begins. Deep (slow-wave) sleep drives physical recovery: tissue repair, immune function, and most nightly growth-hormone release. REM sleep handles cognitive and emotional processing and further memory consolidation.",
    whyItMatters:
      "A typical healthy adult night is roughly 45-55% light, 13-23% deep, and 20-25% REM, with under 5% awake. Heavy training days tend to increase deep sleep share as the body prioritizes physical repair; high stress or late caffeine/alcohol tends to suppress deep and REM sleep.",
    howToRead:
      "Stage percentages from wearables are estimates, not clinical polysomnography — trust the multi-week trend over any single night.",
  },
  sleepScore: {
    label: "Sleep Score",
    unit: "/100",
    whatItIs:
      "A composite of duration, efficiency, stage balance, and restlessness computed by your sleep tracker's algorithm.",
    whyItMatters: "Useful as a personal trend line for how well you're recovering night to night.",
    howToRead:
      "Not comparable across brands — each vendor weights the inputs differently. Use it only against your own history.",
  },
  weight: {
    label: "Body Weight",
    unit: "kg",
    whatItIs: "Body mass, best measured at the same time of day (ideally fasted, post-bathroom, pre-breakfast) for consistency.",
    whyItMatters:
      "Day-to-day weight is dominated by water and glycogen shifts, not fat mass. In a race build, watch for an unplanned downward trend during high-volume weeks — it usually means under-fuelling, not fat loss.",
    howToRead: "Use a 7-day rolling average; ignore single-day swings of up to ~1-1.5 kg.",
  },
  spo2: {
    label: "Blood Oxygen Saturation (SpO2)",
    unit: "%",
    whatItIs: "The percentage of oxygen-saturated hemoglobin in your blood, typically measured overnight by a wearable.",
    whyItMatters:
      "Normal resting SpO2 is ~95-100% at sea level. A sustained drop can reflect altitude, poor sleep position/breathing, or illness.",
    howToRead: "Look at nightly averages over time rather than any single reading — consumer sensors are noisy minute to minute.",
  },
  acwr: {
    label: "Acute:Chronic Workload Ratio",
    unit: "ratio",
    whatItIs:
      "Your rolling 7-day training load divided by your rolling 28-day average weekly load. A widely used sports-science proxy (Gabbett, 2016) for how fast training stress is ramping relative to what your body has adapted to.",
    whyItMatters:
      "A ratio in the ~0.8-1.3 \"sweet spot\" is associated with lower injury risk. Above ~1.5 means load is spiking faster than your body has adapted — a common precursor to overuse injury, especially in the weeks before a race.",
    howToRead:
      "Load here is estimated from session duration as a simple volume proxy. Treat the ratio as a directional signal, not a lab-grade metric.",
  },
  readiness: {
    label: "Readiness",
    unit: "/100",
    whatItIs:
      "A same-day composite of your HRV vs. baseline, resting HR vs. baseline, sleep score, and self-reported soreness.",
    whyItMatters: "Gives a quick read on whether today is a good day to push the planned session or back off.",
    howToRead:
      "Below ~40 → strongly consider an easy day or rest. 40-70 → proceed as planned but listen to how the warm-up feels. Above 70 → green light for quality work.",
  },
  pace: {
    label: "Pace",
    unit: "min/km",
    whatItIs: "Time required to cover one kilometre at a given running speed.",
    whyItMatters: "The primary lever for hitting a specific finish time — your half-marathon goal pace is your goal time divided by 21.0975 km.",
    howToRead: "Zone paces in this plan are anchored to your goal pace: easy runs sit 45-75s/km slower, threshold sits 10-15s/km slower, and VO2max intervals sit 10-15s/km faster.",
  },
  macros: {
    label: "Macronutrients",
    unit: "g",
    whatItIs:
      "Protein (4 kcal/g) builds and repairs muscle tissue. Carbohydrate (4 kcal/g) is the primary fuel for moderate-to-high intensity running, stored as muscle/liver glycogen. Fat (9 kcal/g) fuels low-intensity efforts and supports hormone production.",
    whyItMatters:
      "Endurance training increases carbohydrate and protein needs above sedentary guidelines: roughly 5-8 g/kg/day carbs (up to 10-12 g/kg during carb-loading) and 1.4-2.0 g/kg/day protein for runners in heavy training.",
    howToRead: "Targets here scale off your logged body weight — keep it current for accurate numbers.",
  },
  carbLoad: {
    label: "Carbohydrate Loading",
    unit: "g/kg",
    whatItIs:
      "A short-term increase in carbohydrate intake (typically the final 36-48 hours before a race) to maximise muscle and liver glycogen stores.",
    whyItMatters:
      "For efforts over ~90 minutes like a half marathon, topped-up glycogen stores delay the point at which you run out of readily available fuel (\"hitting the wall\").",
    howToRead: "Aim for roughly 8-10 g of carbohydrate per kg of body weight per day for the 1-2 days before the race, while keeping fibre and fat moderate to avoid GI discomfort.",
  },
  hydration: {
    label: "Hydration",
    unit: "ml",
    whatItIs: "Fluid intake tracked across the day.",
    whyItMatters:
      "Even 2% body-mass fluid loss measurably impairs endurance performance and raises perceived effort and heart rate at a given pace.",
    howToRead: "A common baseline is ~30-40 ml/kg/day at rest, plus roughly 400-800 ml per hour of running depending on sweat rate and heat.",
  },
};

export function formatDuration(min: number): string {
  if (!Number.isFinite(min) || min <= 0) return "0:00";
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}`;
  return `${m} min`;
}

export function formatPaceSecPerKm(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "—";
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}/km`;
}

export function paceSecPerKm(distanceKm: number, durationMin: number): number {
  if (!distanceKm || !durationMin) return 0;
  return (durationMin * 60) / distanceKm;
}

export function goalPaceSecPerKm(goalTimeMin: number): number {
  return (goalTimeMin * 60) / 21.0975;
}

export function mean(values: number[]): number {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const m = mean(values);
  const variance = mean(values.map((v) => (v - m) ** 2));
  return Math.sqrt(variance);
}

/** How many standard deviations `value` sits from the rolling baseline. 0 if not enough history. */
export function zScore(value: number, baseline: number[]): number {
  if (baseline.length < 3) return 0;
  const sd = stdDev(baseline);
  if (sd === 0) return 0;
  return (value - mean(baseline)) / sd;
}

export interface ReadinessInputs {
  hrvToday?: number;
  hrvBaseline: number[];
  rhrToday?: number;
  rhrBaseline: number[];
  sleepScoreToday?: number;
  sorenessToday?: number; // 1-5, 5 = very sore
}

export interface ReadinessResult {
  score: number; // 0-100
  band: "low" | "moderate" | "high";
  drivers: string[];
}

/** Same-day readiness composite — see METRIC_INFO.readiness for the definition. */
export function computeReadiness(input: ReadinessInputs): ReadinessResult {
  const drivers: string[] = [];
  let score = 65; // neutral baseline when data is sparse
  let weight = 0;
  let weighted = 0;

  if (input.hrvToday != null && input.hrvBaseline.length >= 3) {
    const z = zScore(input.hrvToday, input.hrvBaseline);
    const contribution = clamp(50 + z * 25, 0, 100);
    weighted += contribution * 0.35;
    weight += 0.35;
    if (z <= -1) drivers.push("HRV below baseline");
    if (z >= 1) drivers.push("HRV above baseline");
  }
  if (input.rhrToday != null && input.rhrBaseline.length >= 3) {
    const z = zScore(input.rhrToday, input.rhrBaseline);
    const contribution = clamp(50 - z * 25, 0, 100); // higher RHR than baseline is bad
    weighted += contribution * 0.25;
    weight += 0.25;
    if (z >= 1) drivers.push("Resting HR elevated");
  }
  if (input.sleepScoreToday != null) {
    weighted += clamp(input.sleepScoreToday, 0, 100) * 0.25;
    weight += 0.25;
    if (input.sleepScoreToday < 60) drivers.push("Sleep score low");
  }
  if (input.sorenessToday != null) {
    const contribution = clamp(100 - (input.sorenessToday - 1) * 25, 0, 100);
    weighted += contribution * 0.15;
    weight += 0.15;
    if (input.sorenessToday >= 4) drivers.push("High soreness reported");
  }

  score = weight > 0 ? Math.round(weighted / weight) : score;
  const band: ReadinessResult["band"] = score < 40 ? "low" : score < 70 ? "moderate" : "high";
  return { score, band, drivers };
}

/** Acute:chronic workload ratio from a simple duration-based load proxy. */
export function computeAcwr(loadByDayMin: number[]): { acute: number; chronic: number; ratio: number } {
  const last7 = loadByDayMin.slice(-7);
  const last28 = loadByDayMin.slice(-28);
  const acute = last7.reduce((a, b) => a + b, 0);
  const chronicWeekly = last28.length ? (last28.reduce((a, b) => a + b, 0) / last28.length) * 7 : 0;
  const ratio = chronicWeekly > 0 ? acute / chronicWeekly : 0;
  return { acute, chronic: chronicWeekly, ratio };
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}
