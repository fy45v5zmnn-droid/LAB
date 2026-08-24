import { useMemo } from "react";
import { GlassCard, SectionTitle } from "../components/ui/GlassCard";
import { RecoveryRing } from "../components/ui/RecoveryRing";
import { StatTile } from "../components/ui/StatTile";
import { TileSkeleton } from "../components/ui/States";
import { LoadBars } from "../components/charts/LoadBars";
import type { AppData } from "../lib/useAppData";
import {
  bandLabel,
  deriveRecovery,
  formatDuration,
  recoveryBand,
  shortDate,
  weekSummary,
} from "../lib/metrics";
import { daysToRace, dayKm, dayTss, race, resolveDay, sportColorVar, sportLabel } from "../lib/plan";

export function DashboardHome({ data, onLogDay }: { data: AppData; onLogDay: () => void }) {
  const { today, entries, entriesSorted, activitiesByDay, baseline, hydrated } = data;

  const entry = entries[today];
  const recovery = useMemo(() => deriveRecovery(entry, baseline), [entry, baseline]);
  const band = recovery === null ? null : recoveryBand(recovery);

  const { week, days, plannedTss, actualTss } = useMemo(
    () => weekSummary(today, entries, activitiesByDay),
    [today, entries, activitiesByDay],
  );

  const { day } = resolveDay(today);
  const countdown = daysToRace(today);
  const todayActivities = activitiesByDay.get(today) ?? [];

  const loadData = days.map((d) => ({ label: d.dow, planned: d.planned, actual: d.actual }));

  // Yesterday's figures, for the "vs" hints.
  const prev = entriesSorted.filter((e) => e.date < today).at(-1);
  const delta = (curr?: number, before?: number, unit = "") => {
    if (typeof curr !== "number" || typeof before !== "number") return undefined;
    const d = Math.round((curr - before) * 10) / 10;
    if (d === 0) return "stable";
    return `${d > 0 ? "+" : ""}${d}${unit} vs hier`;
  };

  return (
    <div className="flex flex-col gap-7">
      {/* Headline */}
      <section>
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-ink-muted">{shortDate(today)}</p>
            <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              {band ? bandLabel[band] : "Rien saisi aujourd'hui"}
            </h1>
          </div>
          <div className="text-right">
            <p className="grad-text text-2xl font-semibold tracking-tight sm:text-3xl">
              {countdown > 0 ? `J−${countdown}` : countdown === 0 ? "Jour J" : "—"}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">{race.name}</p>
          </div>
        </div>

        <GlassCard interactive className="p-5 sm:p-6">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
            <RecoveryRing value={recovery} />

            <div className="w-full flex-1">
              {recovery === null ? (
                <>
                  <p className="text-[13px] leading-relaxed text-ink-muted">
                    Saisis ton HRV, ta fréquence cardiaque au repos et ton sommeil du matin — le score se calcule
                    par rapport à ta propre moyenne des 7 derniers jours.
                  </p>
                  <button onClick={onLogDay} className="btn-grad grad-bg mt-4 px-5 py-2.5 text-[13px]">
                    Saisir ce matin
                  </button>
                </>
              ) : (
                <>
                  <p className="text-[13px] leading-relaxed text-ink-muted">
                    {entry?.recovery !== undefined
                      ? "Score saisi manuellement."
                      : "Estimé à partir de ton HRV, ta FC de repos et ton sommeil, comparés à ta moyenne 7 jours."}
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <MiniStat label="HRV" value={entry?.hrv} unit="ms" />
                    <MiniStat label="FC repos" value={entry?.rhr} unit="bpm" />
                    <MiniStat label="Sommeil" value={entry?.sleep} unit="h" />
                  </div>
                </>
              )}
            </div>
          </div>
        </GlassCard>
      </section>

      {/* Quick stats */}
      <section>
        <SectionTitle title="En un coup d'œil" note={prev ? `vs ${shortDate(prev.date)}` : undefined} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {!hydrated ? (
            <>
              <TileSkeleton />
              <TileSkeleton />
              <TileSkeleton />
              <TileSkeleton />
            </>
          ) : (
            <>
              <StatTile
                label="Sommeil"
                value={entry?.sleep ?? "—"}
                unit="h"
                hint={delta(entry?.sleep, prev?.sleep, " h")}
                delay={0}
              />
              <StatTile
                label="HRV"
                value={entry?.hrv ?? "—"}
                unit="ms"
                hint={delta(entry?.hrv, prev?.hrv, " ms")}
                delay={60}
              />
              <StatTile
                label="FC repos"
                value={entry?.rhr ?? "—"}
                unit="bpm"
                hint={delta(entry?.rhr, prev?.rhr, " bpm")}
                delay={120}
              />
              <StatTile
                label="Charge / semaine"
                value={actualTss > 0 ? actualTss : "—"}
                unit="TSS"
                hint={`prévu ${plannedTss}`}
                delay={180}
              />
            </>
          )}
        </div>
      </section>

      {/* Today's plan */}
      <section>
        <SectionTitle title="Séances du jour" note={`${week.label} · ${week.phase}`} />
        <GlassCard className="p-5">
          {day.sessions.length === 0 ? (
            <p className="text-[13px] text-ink-muted">Rien de prévu aujourd&apos;hui.</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {day.sessions.map((s, i) => (
                <li key={i} className="flex gap-3.5">
                  <span
                    className="mt-1 size-2.5 flex-shrink-0 rounded-full"
                    style={{ background: sportColorVar[s.sport] }}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-ink-faint">
                        {s.slot}
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{ color: sportColorVar[s.sport], background: "rgba(16,19,31,0.05)" }}
                      >
                        {sportLabel[s.sport]}
                      </span>
                      {s.isKey && (
                        <span className="grad-bg rounded-full px-2 py-0.5 text-[10px] font-semibold text-white">
                          Clé
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[13.5px] font-medium leading-snug text-ink">{s.title}</p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      {[s.km ? `${s.km} km` : null, s.pace, s.tss ? `${s.tss} TSS` : null]
                        .filter(Boolean)
                        .join("  ·  ")}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/60 pt-3.5">
            <span className="text-[11px] text-ink-muted">
              {dayKm(day) > 0 && `${dayKm(day)} km · `}
              {dayTss(day)} TSS prévus
            </span>
            <span
              className={`text-[11px] font-semibold ${entry?.completed ? "text-good" : "text-ink-faint"}`}
            >
              {entry?.completed ? "Réalisé" : "Non validé"}
            </span>
          </div>
        </GlassCard>
      </section>

      {/* Weekly load */}
      <section>
        <SectionTitle
          title="Charge de la semaine"
          note={actualTss > 0 ? `${actualTss} / ${plannedTss} TSS` : `${plannedTss} TSS prévus`}
        />
        <GlassCard className="p-5">
          <LoadBars data={loadData} />
          <div className="mt-3 flex flex-wrap gap-4 border-t border-white/60 pt-3">
            <Legend color="rgba(16,19,31,0.18)" label="Prévu" />
            <Legend color="var(--color-accent-violet)" label="Réalisé" />
          </div>
        </GlassCard>
      </section>

      {/* Today's activities from Strava */}
      {todayActivities.length > 0 && (
        <section>
          <SectionTitle title="Activités enregistrées" note="Strava" />
          <div className="flex flex-col gap-2.5">
            {todayActivities.map((a) => (
              <GlassCard key={a.id} interactive className="flex items-center gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium text-ink">{a.name}</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    {a.distanceKm} km · {formatDuration(a.movingSeconds)} · {a.elevationM} m D+
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function MiniStat({ label, value, unit }: { label: string; value?: number; unit: string }) {
  return (
    <div className="glass-inset px-3 py-2.5">
      <p className="text-[9px] font-semibold uppercase tracking-widest text-ink-muted">{label}</p>
      <p className="mt-1 text-[15px] font-semibold text-ink">
        {value ?? "—"}
        {value !== undefined && <span className="ml-0.5 text-[10px] font-medium text-ink-muted">{unit}</span>}
      </p>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
      <span className="size-2 rounded-sm" style={{ background: color }} />
      {label}
    </span>
  );
}
