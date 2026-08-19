"use client";

import Link from "next/link";
import { Bike, Camera, Footprints, Gauge, Plus, Smile } from "lucide-react";
import { GlassCard } from "@/components/lab/ui/glass-card";
import { StatTile } from "@/components/lab/ui/stat-tile";
import { SectionHeading } from "@/components/lab/ui/section-heading";
import { EmptyState } from "@/components/lab/ui/empty-state";
import { Button } from "@/components/lab/ui/button";
import { InfoTooltip } from "@/components/lab/ui/info-tooltip";
import { ReadinessHero } from "@/components/lab/dashboard/readiness-hero";
import { useImageUrl } from "@/lib/lab/use-image-url";
import { useLabCollection, useLabState, isoDiffDays, todayISO } from "@/lib/lab/store";
import type { BikeEntry, FeelEntry, HealthEntry, HrvEntry, PlanDay, RunEntry, ScreenshotImport, SleepEntry } from "@/lib/lab/types";
import { buildDailyLoadMinutes, latestByDate, recentValues, sortByDateAsc, sumBy, withinLastDays } from "@/lib/lab/aggregate";
import { computeAcwr, computeReadiness, formatDuration, METRIC_INFO } from "@/lib/lab/metrics";
import { defaultPlanSettings } from "@/lib/lab/plan";

const FEEL_LABELS: { key: keyof Pick<FeelEntry, "mood" | "energy" | "soreness" | "motivation" | "stress">; label: string; invert?: boolean }[] = [
  { key: "mood", label: "Mood" },
  { key: "energy", label: "Energy" },
  { key: "motivation", label: "Motivation" },
  { key: "soreness", label: "Soreness", invert: true },
  { key: "stress", label: "Stress", invert: true },
];

export function Overview() {
  const sleep = useLabCollection<SleepEntry>("sleep");
  const hrv = useLabCollection<HrvEntry>("hrv");
  const health = useLabCollection<HealthEntry>("health");
  const run = useLabCollection<RunEntry>("run");
  const bike = useLabCollection<BikeEntry>("bike");
  const feel = useLabCollection<FeelEntry>("feel");
  const imports = useLabCollection<ScreenshotImport>("imports");
  const [planSettings] = useLabState("plan-settings", defaultPlanSettings());
  const [planDays] = useLabState<PlanDay[]>("plan-days", []);

  const latestSleep = latestByDate(sleep.items);
  const latestHrv = latestByDate(hrv.items);
  const latestHealth = latestByDate(health.items);
  const latestFeel = latestByDate(feel.items);

  const restingHrToday = latestHealth?.restingHr ?? latestHrv?.restingHr;
  const readiness = computeReadiness({
    hrvToday: latestHrv?.rmssdMs,
    hrvBaseline: recentValues(hrv.items, (e) => e.rmssdMs, 14),
    rhrToday: restingHrToday,
    rhrBaseline: recentValues(health.items, (e) => e.restingHr, 14),
    sleepScoreToday: latestSleep?.score,
    sorenessToday: latestFeel?.soreness,
  });

  const daysToRace = isoDiffDays(todayISO(), planSettings.raceDateISO);
  const today = todayISO();
  const todaysPlan = planDays.find((d) => d.date === today);
  const nextSession = todaysPlan?.sessions[0];

  const last7Run = withinLastDays(run.items, 7);
  const last7Bike = withinLastDays(bike.items, 7);
  const loadSeries = buildDailyLoadMinutes(
    [run.items.map((r) => ({ date: r.date, durationMin: r.durationMin })), bike.items.map((b) => ({ date: b.date, durationMin: b.durationMin }))],
    28,
  );
  const acwr = computeAcwr(loadSeries);

  const recentImports = sortByDateAsc(imports.items).slice(-6).reverse();

  return (
    <div className="flex flex-col gap-8">
      <ReadinessHero
        readiness={readiness}
        raceName={planSettings.raceName}
        daysToRace={daysToRace}
        nextSessionTitle={nextSession?.title}
        nextSessionDetail={nextSession?.detail}
      />

      <section className="flex flex-col gap-4">
        <SectionHeading
          title="Sleep, HRV & health"
          subtitle="Your body's leading indicators — tap the info icon on any tile for exactly what it means."
          action={
            <Link href="/data">
              <Button variant="secondary" size="sm">
                <Plus className="h-3.5 w-3.5" aria-hidden /> Log data
              </Button>
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatTile
            label="HRV (rMSSD)"
            value={latestHrv?.rmssdMs ?? "—"}
            unit={latestHrv ? "ms" : undefined}
            accent="var(--lab-hrv)"
            trend={recentValues(hrv.items, (e) => e.rmssdMs, 14)}
            info={METRIC_INFO.hrv}
            footnote={latestHrv ? `As of ${latestHrv.date}` : "No entries yet"}
          />
          <StatTile
            label="Resting HR"
            value={restingHrToday ?? "—"}
            unit={restingHrToday ? "bpm" : undefined}
            accent="var(--lab-health)"
            trend={recentValues(health.items, (e) => e.restingHr, 14)}
            info={METRIC_INFO.restingHr}
            footnote={latestHealth ? `As of ${latestHealth.date}` : "No entries yet"}
          />
          <StatTile
            label="Sleep"
            value={latestSleep ? formatDuration(latestSleep.durationMin) : "—"}
            accent="var(--lab-sleep)"
            trend={recentValues(sleep.items, (e) => e.durationMin, 14)}
            info={METRIC_INFO.sleepDuration}
            footnote={latestSleep?.score ? `Score ${latestSleep.score}/100` : latestSleep ? latestSleep.date : "No entries yet"}
          />
          <StatTile
            label="Weight"
            value={latestHealth?.weightKg ?? "—"}
            unit={latestHealth?.weightKg ? "kg" : undefined}
            accent="var(--lab-magenta)"
            trend={recentValues(health.items, (e) => e.weightKg, 14)}
            info={METRIC_INFO.weight}
            footnote={latestHealth ? `As of ${latestHealth.date}` : "No entries yet"}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeading title="Training load" subtitle="Last 7 days of running and cycling, plus how fast load is ramping." />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <GlassCard accent="var(--lab-run)" className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-(--lab-run)/15 text-(--lab-run)">
              <Footprints className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-(--lab-muted)">Running · 7d</p>
              <p className="lab-display lab-mono text-2xl font-semibold text-(--lab-ink)">
                {sumBy(last7Run, (r) => r.distanceKm).toFixed(1)} <span className="text-sm font-normal text-(--lab-muted)">km</span>
              </p>
              <p className="text-xs text-(--lab-muted)">{formatDuration(sumBy(last7Run, (r) => r.durationMin))} · {last7Run.length} runs</p>
            </div>
          </GlassCard>
          <GlassCard accent="var(--lab-bike)" className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-(--lab-bike)/15 text-(--lab-bike)">
              <Bike className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-(--lab-muted)">Cycling · 7d</p>
              <p className="lab-display lab-mono text-2xl font-semibold text-(--lab-ink)">
                {sumBy(last7Bike, (b) => b.distanceKm).toFixed(1)} <span className="text-sm font-normal text-(--lab-muted)">km</span>
              </p>
              <p className="text-xs text-(--lab-muted)">{formatDuration(sumBy(last7Bike, (b) => b.durationMin))} · {last7Bike.length} rides</p>
            </div>
          </GlassCard>
          <GlassCard accent="var(--lab-warning)" className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-(--lab-warning)/15 text-(--lab-warning)">
              <Gauge className="h-5 w-5" aria-hidden />
            </span>
            <div className="flex-1">
              <div className="flex items-center gap-1">
                <p className="text-xs font-medium uppercase tracking-wide text-(--lab-muted)">Acute:Chronic ratio</p>
                <InfoTooltip info={METRIC_INFO.acwr} />
              </div>
              <p className="lab-display lab-mono text-2xl font-semibold text-(--lab-ink)">{acwr.ratio ? acwr.ratio.toFixed(2) : "—"}</p>
              <p className="text-xs text-(--lab-muted)">{acwr.ratio === 0 ? "Log more sessions to see this" : acwr.ratio > 1.5 ? "Ramping fast — ease up" : acwr.ratio < 0.8 && acwr.chronic > 0 ? "Load dropping" : "In the healthy range"}</p>
            </div>
          </GlassCard>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="flex flex-col gap-4">
          <SectionHeading title="How you're feeling" />
          <GlassCard accent="var(--lab-feel)">
            {latestFeel ? (
              <div className="flex flex-col gap-3">
                <p className="text-xs text-(--lab-muted)">Latest check-in · {latestFeel.date}</p>
                {FEEL_LABELS.map(({ key, label, invert }) => {
                  const raw = latestFeel[key];
                  const pct = (raw / 5) * 100;
                  const good = invert ? raw <= 2 : raw >= 4;
                  const bad = invert ? raw >= 4 : raw <= 2;
                  const accent = good ? "var(--lab-good)" : bad ? "var(--lab-critical)" : "var(--lab-warning)";
                  return (
                    <div key={key} className="flex items-center gap-3 text-sm">
                      <span className="w-24 shrink-0 text-(--lab-ink-dim)">{label}</span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8">
                        <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: accent }} />
                      </span>
                      <span className="lab-mono w-6 shrink-0 text-right text-(--lab-ink)">{raw}</span>
                    </div>
                  );
                })}
                {latestFeel.note && <p className="mt-1 text-sm italic text-(--lab-ink-dim)">&ldquo;{latestFeel.note}&rdquo;</p>}
              </div>
            ) : (
              <EmptyState
                icon={Smile}
                title="No check-ins yet"
                message="Log mood, energy, soreness, motivation and stress in a few taps."
                action={
                  <Link href="/data">
                    <Button size="sm">Log how you feel</Button>
                  </Link>
                }
              />
            )}
          </GlassCard>
        </section>

        <section className="flex flex-col gap-4">
          <SectionHeading title="Recent screenshots" subtitle="Imported from your watch/app data." />
          <GlassCard accent="var(--lab-violet)">
            {recentImports.length > 0 ? (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {recentImports.map((imp) => (
                  <ImportThumb key={imp.id} item={imp} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Camera}
                title="No screenshots yet"
                message="Snap your sleep/HRV/run app and drop it here to keep a visual record."
                action={
                  <Link href="/data">
                    <Button size="sm">Add a screenshot</Button>
                  </Link>
                }
              />
            )}
          </GlassCard>
        </section>
      </div>
    </div>
  );
}

function ImportThumb({ item }: { item: ScreenshotImport }) {
  const url = useImageUrl(item.imageId);
  return (
    <Link
      href="/data"
      className="group relative aspect-square overflow-hidden rounded-xl border border-(--lab-line) bg-white/5"
      title={item.label}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- locally stored blob URL, next/image can't optimize it
        <img src={url} alt={item.label} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-(--lab-faint)">
          <Camera className="h-4 w-4" aria-hidden />
        </span>
      )}
    </Link>
  );
}
