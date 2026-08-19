import type { Metadata } from "next";
import Link from "next/link";
import { Activity, Zap, Ruler, Trophy } from "lucide-react";
import { DashboardSidebar } from "@/components/cadence/dashboard/sidebar";
import { RecoveryRing } from "@/components/cadence/dashboard/recovery-ring";
import { StatTile } from "@/components/cadence/dashboard/stat-tile";
import { TrendChart } from "@/components/cadence/dashboard/trend-chart";
import { SportSplitChart } from "@/components/cadence/dashboard/sport-split-chart";
import { SessionLog } from "@/components/cadence/dashboard/session-log";
import { dailyMetrics, today, maxEfforts } from "@/lib/cadence/data";

export const metadata: Metadata = {
  title: "Dashboard — Cadence",
};

const effortIcons = [Zap, Activity, Ruler, Trophy];

export default function CadenceDashboardPage() {
  return (
    <div className="cadence flex min-h-screen">
      <DashboardSidebar />

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-(--cad-line) px-6 py-4 md:hidden">
          <Link href="/cadence" className="flex items-center gap-2 font-semibold">
            <Activity className="size-5 text-(--cad-accent)" strokeWidth={2} />
            Cadence
          </Link>
        </header>

        <main className="mx-auto max-w-5xl px-6 py-10">
          <section id="overview" className="scroll-mt-6">
            <div className="cad-mono text-[11px] uppercase tracking-wide text-(--cad-muted)">
              Wednesday, Aug 19
            </div>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Overview</h1>

            <div className="cad-glass mt-6 rounded-2xl p-6">
              <RecoveryRing score={today.recovery} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <StatTile label="HRV" value={String(today.hrv)} unit="ms" delta="+3 vs 7d avg" deltaGood />
              <StatTile label="Resting HR" value={String(today.rhr)} unit="bpm" delta="-1 vs 7d avg" deltaGood />
              <StatTile label="Sleep" value={today.sleepH.toFixed(1)} unit="hrs" />
              <StatTile label="This week" value="8h 45m" unit="training" />
            </div>
          </section>

          <section id="recovery" className="mt-14 scroll-mt-6">
            <h2 className="text-lg font-semibold tracking-tight">Recovery trend</h2>
            <p className="mt-1 text-sm text-(--cad-muted)">14-day view. Hover a point for the exact reading.</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <TrendChart
                title="HRV"
                unit="ms"
                points={dailyMetrics.map((d) => ({ label: d.date, value: d.hrv }))}
                color="var(--cad-seq-400)"
              />
              <TrendChart
                title="Resting heart rate"
                unit="bpm"
                points={dailyMetrics.map((d) => ({ label: d.date, value: d.rhr }))}
                color="var(--cad-run)"
              />
            </div>
          </section>

          <section id="effort" className="mt-14 scroll-mt-6">
            <h2 className="text-lg font-semibold tracking-tight">Max effort, all time</h2>
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
              {maxEfforts.map((m, i) => {
                const Icon = effortIcons[i];
                return (
                  <div key={m.label} className="cad-glass rounded-2xl p-5">
                    <Icon className="size-4 text-(--cad-accent)" strokeWidth={1.75} />
                    <div className="cad-mono cad-tabular mt-3 text-2xl font-semibold">
                      {m.value}
                      {m.unit && <span className="ml-1 text-xs font-normal text-(--cad-muted)">{m.unit}</span>}
                    </div>
                    <div className="mt-1 text-xs text-(--cad-muted)">{m.label}</div>
                    <div className="mt-2 text-[11px] text-(--cad-faint)">{m.context}</div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mt-14">
            <SportSplitChart />
          </section>

          <section id="log" className="mt-14 scroll-mt-6">
            <h2 className="text-lg font-semibold tracking-tight">Training log</h2>
            <p className="mt-1 text-sm text-(--cad-muted)">Every session, classified by sport.</p>
            <div className="mt-5">
              <SessionLog />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
