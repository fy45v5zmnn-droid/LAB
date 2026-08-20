"use client";

import { Coffee, Droplets, Flag, MapPin, Moon, Timer } from "lucide-react";
import { athlete, benchmarkGrid, nutritionTargets, race, shortDate } from "@/lib/loadlog/plan";
import { Chip, Glass, PageHead, SectionHead, Stat } from "./ui";
import { EditableValue } from "./editable-value";

const PB_LABELS: Record<string, string> = {
  "5k": "5 km",
  "10k_predicted": "10 km (projeté)",
  half: "Semi",
  ultra: "Ultra",
};

function SplitTable({ splits, tone }: { splits: Record<string, string>; tone: string }) {
  return (
    <div className="mt-4 grid grid-cols-4 gap-2">
      {Object.entries(splits).map(([k, v]) => (
        <div key={k} className="ll-inset rounded-[var(--ll-r-sm)] px-2 py-2.5 text-center">
          <div className="ll-mono text-[9px] uppercase tracking-[0.12em] text-(--ll-faint)">{k}</div>
          <div className="ll-mono mt-1.5 text-[12.5px] font-semibold" style={{ color: tone }}>
            {v}
          </div>
        </div>
      ))}
    </div>
  );
}

export function RacePage() {
  return (
    <section>
      <PageHead
        eyebrow={`${shortDate(race.date)} · ${race.startTime}`}
        title={race.name}
        lead={race.profile}
      />

      {/* Goals */}
      <div className="mb-7 grid gap-2.5 sm:grid-cols-2">
        <Glass className="p-5" radius="md">
          <div className="mb-1 flex items-center gap-2">
            <Chip tone="var(--ll-signal)">Objectif A</Chip>
          </div>
          <div className="ll-num mt-3 text-[38px] font-semibold leading-none text-(--ll-signal)">{race.goalA.time}</div>
          <div className="ll-mono mt-2 text-[11px] text-(--ll-muted)">{race.goalA.pace} / km</div>
          <SplitTable splits={race.goalA.splits} tone="var(--ll-signal)" />
        </Glass>

        <Glass className="p-5" radius="md">
          <div className="mb-1 flex items-center gap-2">
            <Chip>Objectif B</Chip>
          </div>
          <div className="ll-num mt-3 text-[38px] font-semibold leading-none text-(--ll-text-dim)">{race.goalB.time}</div>
          <div className="ll-mono mt-2 text-[11px] text-(--ll-muted)">{race.goalB.pace} / km</div>
          <SplitTable splits={race.goalB.splits} tone="var(--ll-text-dim)" />
        </Glass>
      </div>

      {/* Benchmark */}
      <div className="mb-7">
        <SectionHead title="Test de calage" note={`${benchmarkGrid.event} · ${shortDate(benchmarkGrid.date)}`} />
        <Glass className="overflow-hidden p-1.5">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {["Chrono 10 km", "Lecture", "Cible semi"].map((h, i) => (
                  <th
                    key={h}
                    className={`ll-mono border-b border-(--ll-line-soft) px-3 py-2.5 text-[9px] font-medium uppercase tracking-[0.14em] text-(--ll-faint) ${
                      i === 2 ? "text-right" : "text-left"
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {benchmarkGrid.thresholds.map((t, i) => {
                const last = i === benchmarkGrid.thresholds.length - 1;
                return (
                  <tr key={t.max}>
                    <td className="ll-mono border-b border-(--ll-line-soft) px-3 py-3 text-[12.5px] font-semibold text-(--ll-text)">
                      {last ? "au-delà" : `≤ ${t.max}`}
                    </td>
                    <td className="border-b border-(--ll-line-soft) px-3 py-3 text-[12px] text-(--ll-muted)">{t.verdict}</td>
                    <td className="ll-mono border-b border-(--ll-line-soft) px-3 py-3 text-right text-[12px]">
                      <span className={i <= 1 ? "text-(--ll-signal)" : "text-(--ll-text-dim)"}>{t.halfGoal}</span>
                      {t.pace !== "—" && <span className="ml-1.5 text-(--ll-faint)">{t.pace}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Glass>
      </div>

      {/* Race-day protocol */}
      <div className="mb-7">
        <SectionHead title="Protocole jour J" />
        <Glass className="p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Row Icon={MapPin} label="Départ">
              {race.startLocation}
            </Row>
            <Row Icon={Flag} label="Arrivée">
              {race.finishLocation}
            </Row>
            <Row Icon={Droplets} label="Ravitaillement">
              km {race.fuelingKm.join(" · ")}
            </Row>
            <Row Icon={Coffee} label="Caféine">
              {race.caffeineMg} mg, {race.caffeineTimingMin} min avant
            </Row>
            <Row Icon={Timer} label="Forme visée">
              TSB {race.tsbPreRace} avant course · {race.targetOnRaceDay.tsb} le jour J
            </Row>
            <Row Icon={Moon} label="Heure d'hiver">
              {race.dstNote}
            </Row>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-x-4 gap-y-5 border-t border-(--ll-line-soft) pt-5">
            <Stat value={race.targetOnRaceDay.ctl} label="CTL cible" tone="#3987e5" />
            <Stat value={race.targetOnRaceDay.atl} label="ATL cible" tone="#d95926" />
            <Stat value={nutritionTargets.carbLoad.carbsG} unit="g" label="Charge gluc." tone="var(--ll-warn)" />
          </div>

          <p className="ll-mono mt-4 text-[10.5px] leading-relaxed text-(--ll-faint)">{race.note}</p>
        </Glass>
      </div>

      {/* Personal bests */}
      <div>
        <SectionHead title="Records perso" note="clique pour corriger" />
        <Glass className="p-2">
          {Object.entries(athlete.pbs).map(([k, v]) => (
            <div
              key={k}
              className="flex items-center justify-between gap-3 border-b border-(--ll-line-soft) px-3 py-3 last:border-b-0"
            >
              <span className="text-[12.5px] font-medium text-(--ll-text)">{PB_LABELS[k] ?? k}</span>
              <span className="ll-mono text-[13px] text-(--ll-signal)">
                <EditableValue storageKey={`pb.${k}`} defaultValue={v} />
              </span>
            </div>
          ))}
        </Glass>
      </div>
    </section>
  );
}

function Row({
  Icon,
  label,
  children,
}: {
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4 flex-shrink-0 text-(--ll-signal)" strokeWidth={1.8} />
      <div className="min-w-0">
        <div className="ll-mono text-[9.5px] uppercase tracking-[0.14em] text-(--ll-faint)">{label}</div>
        <div className="mt-1 text-[12.5px] leading-relaxed text-(--ll-text-dim)">{children}</div>
      </div>
    </div>
  );
}
