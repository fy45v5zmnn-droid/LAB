"use client";

import { useState } from "react";
import { Droplet, Plus, Trash2, UtensilsCrossed } from "lucide-react";
import { SectionHeading } from "@/components/lab/ui/section-heading";
import { GlassCard } from "@/components/lab/ui/glass-card";
import { RingProgress } from "@/components/lab/ui/ring-progress";
import { Button } from "@/components/lab/ui/button";
import { Field, Input } from "@/components/lab/ui/field";
import { InfoTooltip } from "@/components/lab/ui/info-tooltip";
import { EmptyState } from "@/components/lab/ui/empty-state";
import { newId, nowTs, todayISO, useLabCollection, useLabState, isoDiffDays } from "@/lib/lab/store";
import { computeTargets, raceCarbLoadGrams, sumMeals } from "@/lib/lab/nutrition";
import { defaultPlanSettings } from "@/lib/lab/plan";
import { METRIC_INFO } from "@/lib/lab/metrics";
import type { HealthEntry, MealEntry, RunEntry, BikeEntry, WaterEntry } from "@/lib/lab/types";
import { latestByDate, sumBy, withinLastDays } from "@/lib/lab/aggregate";

const WATER_QUICK_ADD = [250, 500, 750];

export function NutritionPage() {
  const today = todayISO();
  const meals = useLabCollection<MealEntry>("meals");
  const water = useLabCollection<WaterEntry>("water");
  const health = useLabCollection<HealthEntry>("health");
  const run = useLabCollection<RunEntry>("run");
  const bike = useLabCollection<BikeEntry>("bike");
  const [planSettings] = useLabState("plan-settings", defaultPlanSettings());
  const [carbLoadOverride, setCarbLoadOverride] = useLabState<boolean | null>("nutrition-carb-load-override", null);

  const weightKg = latestByDate(health.items)?.weightKg;
  const daysToRace = isoDiffDays(today, planSettings.raceDateISO);
  const carbLoadDefault = daysToRace >= 0 && daysToRace <= 1;
  const carbLoad = carbLoadOverride ?? carbLoadDefault;

  const trainingMinToday = sumBy(withinLastDays(run.items, 1).filter((r) => r.date === today), (r) => r.durationMin) + sumBy(withinLastDays(bike.items, 1).filter((b) => b.date === today), (b) => b.durationMin);

  const targets = computeTargets(weightKg, { trainingMin: trainingMinToday, carbLoad });
  const todaysMeals = meals.items.filter((m) => m.date === today);
  const todaysWater = water.items.filter((w) => w.date === today);
  const totals = sumMeals(todaysMeals);
  const waterTotal = sumBy(todaysWater, (w) => w.ml);
  const carbLoadRange = raceCarbLoadGrams(weightKg);

  function addWater(ml: number) {
    water.add({ id: newId("water"), date: today, ml, at: nowTs() });
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeading title="Nutrition" subtitle="Targets scale with your logged weight and today's training — precise, not generic." />

      {daysToRace >= 0 && daysToRace <= 2 && (
        <GlassCard accent="var(--lab-nutrition)" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-medium text-(--lab-ink)">Carb-loading window</p>
              <InfoTooltip info={METRIC_INFO.carbLoad} />
            </div>
            <p className="text-sm text-(--lab-ink-dim)">
              Aim for {carbLoadRange.low}-{carbLoadRange.high}g of carbs today ({weightKg ? "based on your logged weight" : "using a 70kg default — log your weight for precision"}).
            </p>
          </div>
        </GlassCard>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <RingStat label="Calories" value={totals.calories} target={targets.calories} unit="kcal" accent="var(--lab-nutrition)" />
        <RingStat label="Protein" value={totals.proteinG} target={targets.proteinG} unit="g" accent="var(--lab-run)" />
        <RingStat label="Carbs" value={totals.carbsG} target={targets.carbsG} unit="g" accent="var(--lab-hrv)" />
        <RingStat label="Fat" value={totals.fatG} target={targets.fatG} unit="g" accent="var(--lab-feel)" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
        <GlassCard accent="var(--lab-nutrition)" className="flex flex-col gap-4">
          <div className="flex items-center gap-1.5">
            <UtensilsCrossed className="h-4 w-4 text-(--lab-nutrition)" aria-hidden />
            <h3 className="lab-display text-base font-semibold text-(--lab-ink)">Today&apos;s meals</h3>
            <InfoTooltip info={METRIC_INFO.macros} />
          </div>
          <MealForm onAdd={(m) => meals.add(m)} />
          {todaysMeals.length === 0 ? (
            <EmptyState icon={UtensilsCrossed} title="No meals logged today" message="Add what you ate to track macros against your targets." />
          ) : (
            <ul className="flex flex-col gap-1.5">
              {todaysMeals.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-2 rounded-lg border border-(--lab-line) bg-white/4 px-3 py-2 text-sm">
                  <div className="min-w-0">
                    <p className="truncate text-(--lab-ink)">{m.name}</p>
                    <p className="text-xs text-(--lab-muted)">
                      {m.calories} kcal · P{m.proteinG} C{m.carbsG} F{m.fatG}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => meals.remove(m.id)}
                    aria-label={`Remove ${m.name}`}
                    className="shrink-0 cursor-pointer rounded-lg p-1.5 text-(--lab-faint) hover:bg-(--lab-critical)/15 hover:text-(--lab-critical)"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>

        <div className="flex flex-col gap-4">
          <GlassCard accent="var(--lab-sleep)" className="flex flex-col gap-3">
            <div className="flex items-center gap-1.5">
              <Droplet className="h-4 w-4 text-(--lab-sleep)" aria-hidden />
              <h3 className="lab-display text-base font-semibold text-(--lab-ink)">Hydration</h3>
              <InfoTooltip info={METRIC_INFO.hydration} />
            </div>
            <div className="flex items-center gap-4">
              <RingProgress
                value={(waterTotal / targets.waterMl) * 100}
                size={84}
                strokeWidth={8}
                accent="var(--lab-sleep)"
                label={<span className="lab-mono text-sm font-semibold text-(--lab-ink)">{(waterTotal / 1000).toFixed(1)}L</span>}
                sublabel={<span className="text-[9px] text-(--lab-muted)">of {(targets.waterMl / 1000).toFixed(1)}L</span>}
              />
              <div className="flex flex-wrap gap-2">
                {WATER_QUICK_ADD.map((ml) => (
                  <Button key={ml} size="sm" variant="secondary" onClick={() => addWater(ml)}>
                    <Plus className="h-3 w-3" aria-hidden /> {ml}ml
                  </Button>
                ))}
              </div>
            </div>
          </GlassCard>

          <GlassCard accent="var(--lab-warning)" className="flex flex-col gap-2">
            <p className="text-sm font-medium text-(--lab-ink)">Carb-load mode</p>
            <p className="text-xs text-(--lab-muted)">
              Automatically on for the final 2 days before {planSettings.raceName}. Override it manually if you want to start earlier.
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant={carbLoadOverride === true ? "primary" : "secondary"} onClick={() => setCarbLoadOverride(true)}>
                On
              </Button>
              <Button size="sm" variant={carbLoadOverride === false ? "primary" : "secondary"} onClick={() => setCarbLoadOverride(false)}>
                Off
              </Button>
              <Button size="sm" variant={carbLoadOverride === null ? "primary" : "ghost"} onClick={() => setCarbLoadOverride(null)}>
                Auto
              </Button>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

function RingStat({ label, value, target, unit, accent }: { label: string; value: number; target: number; unit: string; accent: string }) {
  const pct = target > 0 ? (value / target) * 100 : 0;
  return (
    <GlassCard accent={accent} className="flex flex-col items-center gap-2 text-center">
      <RingProgress
        value={pct}
        size={92}
        strokeWidth={8}
        accent={accent}
        label={<span className="lab-mono text-sm font-semibold text-(--lab-ink)">{Math.round(value)}</span>}
        sublabel={<span className="text-[9px] text-(--lab-muted)">/{Math.round(target)}{unit}</span>}
      />
      <span className="text-xs font-medium uppercase tracking-wide text-(--lab-muted)">{label}</span>
    </GlassCard>
  );
}

function MealForm({ onAdd }: { onAdd: (meal: MealEntry) => void }) {
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !calories) return;
    onAdd({
      id: newId("meal"),
      date: todayISO(),
      name,
      calories: Number(calories) || 0,
      proteinG: Number(protein) || 0,
      carbsG: Number(carbs) || 0,
      fatG: Number(fat) || 0,
    });
    setName("");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      <div className="col-span-2 sm:col-span-1">
        <Field label="Meal" htmlFor="meal-name">
          <Input id="meal-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Oatmeal + banana" required />
        </Field>
      </div>
      <Field label="Kcal" htmlFor="meal-kcal">
        <Input id="meal-kcal" type="number" min={0} value={calories} onChange={(e) => setCalories(e.target.value)} required />
      </Field>
      <Field label="Protein" htmlFor="meal-p">
        <Input id="meal-p" type="number" min={0} value={protein} onChange={(e) => setProtein(e.target.value)} />
      </Field>
      <Field label="Carbs" htmlFor="meal-c">
        <Input id="meal-c" type="number" min={0} value={carbs} onChange={(e) => setCarbs(e.target.value)} />
      </Field>
      <div className="flex items-end gap-2">
        <Field label="Fat" htmlFor="meal-f">
          <Input id="meal-f" type="number" min={0} value={fat} onChange={(e) => setFat(e.target.value)} />
        </Field>
        <Button type="submit" size="sm" variant="primary" className="mb-0.5">
          <Plus className="h-3.5 w-3.5" aria-hidden />
        </Button>
      </div>
    </form>
  );
}
