import { useMemo, useState } from "react";
import { GlassCard, SectionTitle } from "../components/ui/GlassCard";
import { EmptyState } from "../components/ui/States";
import { RecoveryTrend } from "../components/charts/RecoveryTrend";
import { LoadBars } from "../components/charts/LoadBars";
import type { AppData } from "../lib/useAppData";
import { buildTrend, shortDate } from "../lib/metrics";

const RANGES = [
  { days: 7, label: "7 j" },
  { days: 14, label: "14 j" },
  { days: 30, label: "30 j" },
];

export function Trends({ data, onLogDay }: { data: AppData; onLogDay: () => void }) {
  const { today, entries, activitiesByDay, entriesSorted } = data;
  const [days, setDays] = useState(14);

  const trend = useMemo(
    () => buildTrend(today, days, entries, activitiesByDay),
    [today, days, entries, activitiesByDay],
  );

  const scored = trend.filter((p) => p.recovery !== null);
  const avgRecovery =
    scored.length > 0 ? Math.round(scored.reduce((n, p) => n + (p.recovery as number), 0) / scored.length) : null;
  const totalLoad = trend.reduce((n, p) => n + p.load, 0);
  const sleepPoints = trend.filter((p) => p.sleep !== null);
  const avgSleep =
    sleepPoints.length > 0
      ? Math.round((sleepPoints.reduce((n, p) => n + (p.sleep as number), 0) / sleepPoints.length) * 10) / 10
      : null;

  const loadData = trend.map((p) => ({ label: p.label, planned: p.planned, actual: p.load }));

  if (entriesSorted.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <Header days={days} setDays={setDays} />
        <EmptyState
          title="Pas encore de données"
          body="Les tendances se remplissent au fil de tes saisies quotidiennes. Enregistre une première journée pour lancer les courbes."
          action={
            <button onClick={onLogDay} className="btn-grad grad-bg px-5 py-2.5 text-[13px]">
              Saisir une journée
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <Header days={days} setDays={setDays} />

      <div className="grid grid-cols-3 gap-3">
        <Summary label="Récup. moyenne" value={avgRecovery} unit="%" />
        <Summary label="Charge cumulée" value={totalLoad || null} unit="TSS" />
        <Summary label="Sommeil moyen" value={avgSleep} unit="h" />
      </div>

      <section>
        <SectionTitle
          title="Récupération"
          note={`${shortDate(trend[0].date)} → ${shortDate(trend[trend.length - 1].date)}`}
        />
        <GlassCard className="p-5">
          {scored.length < 2 ? (
            <p className="py-8 text-center text-[13px] text-ink-muted">
              Au moins deux jours saisis pour tracer une courbe.
            </p>
          ) : (
            <RecoveryTrend data={trend} />
          )}
        </GlassCard>
      </section>

      <section>
        <SectionTitle title="Charge d'entraînement" note="prévu vs réalisé" />
        <GlassCard className="p-5">
          <LoadBars data={loadData} height={220} />
        </GlassCard>
      </section>
    </div>
  );
}

function Header({ days, setDays }: { days: number; setDays: (n: number) => void }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-medium text-ink-muted">Tendances</p>
        <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          Récupération &amp; <span className="grad-text">charge</span>
        </h1>
      </div>
      <div className="glass flex gap-1 p-1" style={{ borderRadius: 999 }}>
        {RANGES.map((r) => (
          <button
            key={r.days}
            onClick={() => setDays(r.days)}
            aria-pressed={days === r.days}
            className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors duration-200 ${
              days === r.days ? "grad-bg text-white" : "text-ink-muted hover:text-ink"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
    </header>
  );
}

function Summary({ label, value, unit }: { label: string; value: number | null; unit: string }) {
  return (
    <GlassCard interactive className="p-4">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted">{label}</p>
      <p className="stat-figure mt-2 text-xl font-semibold tracking-tight text-ink">
        {value === null ? <span className="text-ink-faint">—</span> : value}
        {value !== null && <span className="ml-1 text-[11px] font-medium text-ink-muted">{unit}</span>}
      </p>
    </GlassCard>
  );
}
