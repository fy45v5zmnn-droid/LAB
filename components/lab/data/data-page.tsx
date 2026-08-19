"use client";

import { useState } from "react";
import { Activity, Bike, Camera, Footprints, HeartPulse, Moon, Smile } from "lucide-react";
import { SectionHeading } from "@/components/lab/ui/section-heading";
import { cn } from "@/lib/utils";
import { MetricSection, numOrUndefined } from "@/components/lab/data/metric-section";
import { ScreenshotSection } from "@/components/lab/data/screenshot-section";
import { newId } from "@/lib/lab/store";
import { formatDuration, formatPaceSecPerKm, METRIC_INFO, paceSecPerKm } from "@/lib/lab/metrics";
import type { BikeEntry, FeelEntry, HealthEntry, HrvEntry, RunEntry, RunKind, SleepEntry } from "@/lib/lab/types";

type TabId = "sleep" | "hrv" | "health" | "run" | "bike" | "feel" | "screenshots";

const TABS: { id: TabId; label: string; icon: typeof Moon; accent: string }[] = [
  { id: "sleep", label: "Sleep", icon: Moon, accent: "var(--lab-sleep)" },
  { id: "hrv", label: "HRV", icon: HeartPulse, accent: "var(--lab-hrv)" },
  { id: "health", label: "Health", icon: Activity, accent: "var(--lab-health)" },
  { id: "run", label: "Running", icon: Footprints, accent: "var(--lab-run)" },
  { id: "bike", label: "Cycling", icon: Bike, accent: "var(--lab-bike)" },
  { id: "feel", label: "Feelings", icon: Smile, accent: "var(--lab-feel)" },
  { id: "screenshots", label: "Screenshots", icon: Camera, accent: "var(--lab-violet)" },
];

const RUN_KINDS: { value: RunKind; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "tempo", label: "Tempo" },
  { value: "interval", label: "Interval" },
  { value: "long", label: "Long run" },
  { value: "race", label: "Race" },
  { value: "recovery", label: "Recovery" },
];

export function DataPage() {
  const [tab, setTab] = useState<TabId>("sleep");

  return (
    <div className="flex flex-col gap-6">
      <SectionHeading title="Data & screenshots" subtitle="Log precisely, or drop in a screenshot to keep a visual record of what your apps show." />

      <div className="lab-scrollbar flex gap-1 overflow-x-auto rounded-full border border-(--lab-line) bg-white/4 p-1">
        {TABS.map(({ id, label, icon: Icon, accent }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
              tab === id ? "text-(--lab-void)" : "text-(--lab-ink-dim) hover:bg-white/6",
            )}
            style={tab === id ? { background: accent } : undefined}
          >
            <Icon className="h-4 w-4" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      {tab === "sleep" && (
        <MetricSection<SleepEntry>
          title="Sleep"
          description="Duration and stage breakdown from your sleep tracker."
          icon={Moon}
          accent="var(--lab-sleep)"
          storageKey="sleep"
          info={METRIC_INFO.sleepDuration}
          fields={[
            { key: "durationMin", label: "Duration", unit: "min", type: "number", min: 0, required: true, placeholder: "435" },
            { key: "score", label: "Sleep score", unit: "/100", type: "number", min: 0, max: 100 },
            { key: "remMin", label: "REM", unit: "min", type: "number", min: 0 },
            { key: "deepMin", label: "Deep", unit: "min", type: "number", min: 0 },
          ]}
          summarize={(e) => `${formatDuration(e.durationMin)}${e.score ? ` · score ${e.score}` : ""}`}
          buildEntry={(v, date, note) => ({
            id: newId("sleep"),
            date,
            note: note || undefined,
            durationMin: Number(v.durationMin) || 0,
            score: numOrUndefined(v.score),
            remMin: numOrUndefined(v.remMin),
            deepMin: numOrUndefined(v.deepMin),
          })}
        />
      )}

      {tab === "hrv" && (
        <MetricSection<HrvEntry>
          title="Heart Rate Variability"
          description="Your morning rMSSD reading, ideally measured at rest right after waking."
          icon={HeartPulse}
          accent="var(--lab-hrv)"
          storageKey="hrv"
          info={METRIC_INFO.hrv}
          fields={[
            { key: "rmssdMs", label: "HRV (rMSSD)", unit: "ms", type: "number", min: 0, required: true, placeholder: "62" },
            { key: "restingHr", label: "Resting HR", unit: "bpm", type: "number", min: 0 },
          ]}
          summarize={(e) => `${e.rmssdMs} ms${e.restingHr ? ` · RHR ${e.restingHr}` : ""}`}
          buildEntry={(v, date, note) => ({
            id: newId("hrv"),
            date,
            note: note || undefined,
            rmssdMs: Number(v.rmssdMs) || 0,
            restingHr: numOrUndefined(v.restingHr),
          })}
        />
      )}

      {tab === "health" && (
        <MetricSection<HealthEntry>
          title="Health"
          description="Weight, resting heart rate and other daily health markers."
          icon={Activity}
          accent="var(--lab-health)"
          storageKey="health"
          info={METRIC_INFO.weight}
          fields={[
            { key: "weightKg", label: "Weight", unit: "kg", type: "number", min: 0, step: 0.1 },
            { key: "restingHr", label: "Resting HR", unit: "bpm", type: "number", min: 0 },
            { key: "bodyFatPct", label: "Body fat", unit: "%", type: "number", min: 0, max: 100, step: 0.1 },
            { key: "spo2Pct", label: "SpO2", unit: "%", type: "number", min: 0, max: 100 },
          ]}
          summarize={(e) => [e.weightKg ? `${e.weightKg} kg` : null, e.restingHr ? `RHR ${e.restingHr}` : null, e.spo2Pct ? `SpO2 ${e.spo2Pct}%` : null].filter(Boolean).join(" · ") || "Entry"}
          buildEntry={(v, date, note) => ({
            id: newId("health"),
            date,
            note: note || undefined,
            weightKg: numOrUndefined(v.weightKg),
            restingHr: numOrUndefined(v.restingHr),
            bodyFatPct: numOrUndefined(v.bodyFatPct),
            spo2Pct: numOrUndefined(v.spo2Pct),
          })}
        />
      )}

      {tab === "run" && (
        <MetricSection<RunEntry>
          title="Running"
          description="Every run — pace is calculated automatically from distance and time."
          icon={Footprints}
          accent="var(--lab-run)"
          storageKey="run"
          info={METRIC_INFO.pace}
          fields={[
            { key: "kind", label: "Type", type: "select", required: true, options: RUN_KINDS.map((k) => ({ value: k.value, label: k.label })) },
            { key: "distanceKm", label: "Distance", unit: "km", type: "number", min: 0, step: 0.1, required: true, placeholder: "10" },
            { key: "durationMin", label: "Duration", unit: "min", type: "number", min: 0, required: true, placeholder: "50" },
            { key: "avgHrBpm", label: "Avg HR", unit: "bpm", type: "number", min: 0 },
            { key: "elevationM", label: "Elevation", unit: "m", type: "number", min: 0 },
          ]}
          summarize={(e) => `${e.distanceKm} km · ${formatPaceSecPerKm(e.avgPaceSecPerKm ?? 0)} · ${e.kind}`}
          buildEntry={(v, date, note) => {
            const distanceKm = Number(v.distanceKm) || 0;
            const durationMin = Number(v.durationMin) || 0;
            return {
              id: newId("run"),
              date,
              note: note || undefined,
              kind: (v.kind as RunKind) || "easy",
              distanceKm,
              durationMin,
              avgHrBpm: numOrUndefined(v.avgHrBpm),
              elevationM: numOrUndefined(v.elevationM),
              avgPaceSecPerKm: paceSecPerKm(distanceKm, durationMin),
            };
          }}
        />
      )}

      {tab === "bike" && (
        <MetricSection<BikeEntry>
          title="Cycling"
          description="Every ride — road, gravel, indoor trainer, whatever moved the legs."
          icon={Bike}
          accent="var(--lab-bike)"
          storageKey="bike"
          fields={[
            { key: "distanceKm", label: "Distance", unit: "km", type: "number", min: 0, step: 0.1, required: true },
            { key: "durationMin", label: "Duration", unit: "min", type: "number", min: 0, required: true },
            { key: "avgHrBpm", label: "Avg HR", unit: "bpm", type: "number", min: 0 },
            { key: "avgPowerW", label: "Avg power", unit: "W", type: "number", min: 0 },
            { key: "elevationM", label: "Elevation", unit: "m", type: "number", min: 0 },
          ]}
          summarize={(e) => `${e.distanceKm} km · ${formatDuration(e.durationMin)}${e.avgPowerW ? ` · ${e.avgPowerW}W` : ""}`}
          buildEntry={(v, date, note) => ({
            id: newId("bike"),
            date,
            note: note || undefined,
            distanceKm: Number(v.distanceKm) || 0,
            durationMin: Number(v.durationMin) || 0,
            avgHrBpm: numOrUndefined(v.avgHrBpm),
            avgPowerW: numOrUndefined(v.avgPowerW),
            elevationM: numOrUndefined(v.elevationM),
          })}
        />
      )}

      {tab === "feel" && (
        <MetricSection<FeelEntry>
          title="How you're feeling"
          description="A quick daily check-in — mood, energy, soreness, motivation and stress, each 1 (low) to 5 (high)."
          icon={Smile}
          accent="var(--lab-feel)"
          storageKey="feel"
          fields={[
            { key: "mood", label: "Mood", type: "number", min: 1, max: 5, required: true, placeholder: "1-5" },
            { key: "energy", label: "Energy", type: "number", min: 1, max: 5, required: true, placeholder: "1-5" },
            { key: "motivation", label: "Motivation", type: "number", min: 1, max: 5, required: true, placeholder: "1-5" },
            { key: "soreness", label: "Soreness", type: "number", min: 1, max: 5, required: true, placeholder: "1-5" },
            { key: "stress", label: "Stress", type: "number", min: 1, max: 5, required: true, placeholder: "1-5" },
          ]}
          summarize={(e) => `Mood ${e.mood} · Energy ${e.energy} · Soreness ${e.soreness}`}
          buildEntry={(v, date, note) => ({
            id: newId("feel"),
            date,
            note: note || undefined,
            mood: Number(v.mood) || 3,
            energy: Number(v.energy) || 3,
            motivation: Number(v.motivation) || 3,
            soreness: Number(v.soreness) || 3,
            stress: Number(v.stress) || 3,
          })}
        />
      )}

      {tab === "screenshots" && <ScreenshotSection />}
    </div>
  );
}
