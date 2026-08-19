import type { MealEntry, NutritionTargets } from "@/lib/lab/types";

const DEFAULT_WEIGHT_KG = 70;

/**
 * Endurance-training macro targets, scaled off logged body weight.
 * Protein 1.6 g/kg (mid-range of the 1.4-2.0 g/kg/day athlete guideline),
 * carbs 6 g/kg on a normal training day (mid-range of 5-8 g/kg), fat fills
 * the remaining calories with an 0.8 g/kg floor for hormonal health.
 * On a flagged carb-load day, carbs jump to 9 g/kg per METRIC_INFO.carbLoad.
 */
export function computeTargets(weightKg: number | undefined, opts: { trainingMin?: number; carbLoad?: boolean } = {}): NutritionTargets {
  const weight = weightKg && weightKg > 0 ? weightKg : DEFAULT_WEIGHT_KG;
  const proteinG = Math.round(weight * 1.6);
  const carbsG = Math.round(weight * (opts.carbLoad ? 9 : 6));
  const proteinKcal = proteinG * 4;
  const carbsKcal = carbsG * 4;

  // Baseline energy need scales with weight and training volume; fat then
  // fills whatever calorie budget remains above the protein+carb floor.
  const baseKcal = weight * 33; // rough resting + light activity baseline
  const trainingKcal = (opts.trainingMin ?? 0) * 9; // ~9 kcal/min for moderate running effort
  const totalKcal = Math.round(baseKcal + trainingKcal);
  const remainingForFat = Math.max(totalKcal - proteinKcal - carbsKcal, weight * 0.8 * 9);
  const fatG = Math.round(remainingForFat / 9);

  const calories = proteinKcal + carbsKcal + fatG * 9;
  const waterMl = Math.round(weight * 35 + (opts.trainingMin ?? 0) * 10);

  return { calories, proteinG, carbsG, fatG, waterMl };
}

export function defaultNutritionTargets(): NutritionTargets {
  return computeTargets(undefined);
}

export function sumMeals(meals: MealEntry[]) {
  return meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      proteinG: acc.proteinG + m.proteinG,
      carbsG: acc.carbsG + m.carbsG,
      fatG: acc.fatG + m.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  );
}

export function raceCarbLoadGrams(weightKg: number | undefined): { low: number; high: number } {
  const weight = weightKg && weightKg > 0 ? weightKg : DEFAULT_WEIGHT_KG;
  return { low: Math.round(weight * 8), high: Math.round(weight * 10) };
}

export function macroCaloriePct(targets: NutritionTargets) {
  const proteinKcal = targets.proteinG * 4;
  const carbsKcal = targets.carbsG * 4;
  const fatKcal = targets.fatG * 9;
  const total = proteinKcal + carbsKcal + fatKcal || 1;
  return {
    protein: Math.round((proteinKcal / total) * 100),
    carbs: Math.round((carbsKcal / total) * 100),
    fat: Math.round((fatKcal / total) * 100),
  };
}
