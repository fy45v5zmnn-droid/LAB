"use client";

import { useMemo } from "react";
import { MapPin, Timer } from "lucide-react";
import { BlackHoleHeroSection } from "@/components/ui/blackhole-hero-section";
import { RecoveryCard } from "./recovery-card";
import { FeelCard } from "./feel-card";
import { AdaptBanner } from "./adapt-banner";
import { SessionRow } from "./session-row";
import { Chip, Glass, SectionHead } from "./ui";
import { useToday } from "./use-today";
import {
  dayIndexFor,
  daysToRace,
  flatDays,
  phaseTone,
  phaseToneColor,
  race,
  shortDate,
} from "@/lib/loadlog/plan";
import { adaptSession, isAdaptOverridden, type AdaptWindow } from "@/lib/loadlog/engine";

const DOW_FULL: Record<string, string> = {
  Lun: "Lundi", Mar: "Mardi", Mer: "Mercredi", Jeu: "Jeudi",
  Ven: "Vendredi", Sam: "Samedi", Dim: "Dimanche",
};

export function HomePage({ sig, onRefresh, onDismiss }: { sig: AdaptWindow; onRefresh: () => void; onDismiss: () => void }) {
  const today = useToday();
  const idx = dayIndexFor(today);
  const entry = flatDays[idx];
  const countdown = daysToRace(today);
  const tone = phaseToneColor[phaseTone(entry.week)];

  const applyAdapt = sig.level !== "low" && !isAdaptOverridden();
  const sessions = useMemo(
    () => (applyAdapt ? entry.day.sessions.map((s) => adaptSession(s, sig.level)) : entry.day.sessions),
    [entry.day.sessions, applyAdapt, sig.level],
  );

  const tss = sessions.reduce((n, s) => n + (s.tss || 0), 0);
  const km = sessions.reduce((n, s) => n + (s.km || 0), 0);
  const next = flatDays[idx + 1];

  return (
    <section>
      {/* Hero — the ambient field the glass panels below sit against. */}
      <header className="relative -mx-5 mb-6 h-[44vh] min-h-[300px] overflow-hidden sm:mx-0 sm:rounded-[var(--ll-r-lg)] sm:border sm:border-(--ll-line)">
        <BlackHoleHeroSection
          focus={[0.76, 0.4]}
          scrim="left"
          scrimStrength={0.9}
          distance={24}
          elevation={-5}
          fov={44}
          glow={0.62}
          steps={240}
          resolution={0.6}
          hotColor="#dceeff"
          midColor="#5cc8ff"
          coolColor="#16303f"
          className="h-full w-full"
        >
          <div className="flex h-full flex-col justify-end p-6 sm:p-8">
            <div className="ll-mono mb-4 flex items-center gap-2.5 text-[10px] uppercase tracking-[0.24em] text-white/55">
              <span className="relative h-1.5 w-1.5">
                <i className="absolute inset-0 rounded-full bg-(--ll-signal)" />
                <i
                  className="ll-motion-safe absolute -inset-1.5 rounded-full border border-(--ll-signal)"
                  style={{ animation: "ll-ring 2.8s ease-out infinite" }}
                />
              </span>
              Load Log
            </div>

            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h1 className="ll-display max-w-[15ch] text-[clamp(30px,5.6vw,46px)] font-semibold leading-[1.03] text-white">
                  Projet 3&apos;13
                </h1>
                <p className="mt-3 max-w-[42ch] text-[13.5px] leading-relaxed text-white/60">
                  {race.name}, {shortDate(race.date)}. Objectif {race.goalA.time} à {race.goalA.pace}/km.
                </p>
              </div>

              <div className="border-l border-white/15 pl-5">
                <div className="ll-num text-[clamp(34px,7vw,54px)] font-semibold leading-[0.9] text-(--ll-signal) [text-shadow:0_0_44px_var(--ll-signal-glow)]">
                  {countdown > 0 ? `J–${countdown}` : countdown === 0 ? "Jour J" : "Terminé"}
                </div>
                <div className="ll-mono mt-2 flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-white/55">
                  <Timer className="size-3" strokeWidth={2} />
                  départ {race.startTime}
                </div>
                <div className="ll-mono mt-1 flex items-center gap-1.5 text-[10px] text-white/45">
                  <MapPin className="size-3" strokeWidth={2} />
                  {race.startLocation}
                </div>
              </div>
            </div>
          </div>
        </BlackHoleHeroSection>
      </header>

      <AdaptBanner sig={sig} onDismiss={onDismiss} />

      {/* Today's actual plan */}
      <div className="mb-6">
        <SectionHead
          title={`${DOW_FULL[entry.day.dow] ?? entry.day.dow} ${shortDate(entry.day.date)}`}
          // The transition block labels itself "Transition" in both fields.
          note={entry.week.label === entry.week.phase ? entry.week.label : `${entry.week.label} · ${entry.week.phase}`}
        />
        <Glass className="p-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Chip tone={tone}>{entry.week.phase}</Chip>
            {tss > 0 && <Chip>{tss} TSS</Chip>}
            {km > 0 && <Chip>{km} km</Chip>}
          </div>

          <div className="flex flex-col gap-4">
            {sessions.map((s, i) => (
              <SessionRow key={i} s={s} />
            ))}
          </div>

          {entry.day.note && (
            <div
              className="mt-4 rounded-[var(--ll-r-sm)] px-3 py-2.5 text-[12px] leading-relaxed"
              style={{ background: "var(--ll-signal-soft)", border: "1px solid var(--ll-signal-line)", color: "var(--ll-text-dim)" }}
            >
              {entry.day.note}
            </div>
          )}

          <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-(--ll-line-soft) pt-3.5">
            <span className="ll-mono text-[10px] uppercase tracking-[0.14em] text-(--ll-faint)">Objectif de la semaine</span>
            <span className="text-[12px] text-(--ll-text-dim)">{entry.week.focus}</span>
          </div>
        </Glass>
      </div>

      {next && (
        <div className="mb-8">
          <SectionHead title="Demain" note={shortDate(next.day.date)} />
          <Glass className="p-4" radius="md">
            <div className="flex flex-col gap-3.5">
              {next.day.sessions.map((s, i) => (
                <SessionRow key={i} s={s} compact />
              ))}
            </div>
          </Glass>
        </div>
      )}

      <div className="mb-6">
        <SectionHead title="Récupération du matin" note="saisie manuelle" />
        <RecoveryCard onChange={onRefresh} />
      </div>

      <div className="mb-8">
        <SectionHead title="Comment tu te sens" note="influence le plan" />
        <FeelCard onChange={onRefresh} />
      </div>

      <footer className="ll-mono pb-2 text-center text-[10px] leading-relaxed text-(--ll-faint)">
        Récup &amp; ressenti : saisie perso, stockée localement dans ce navigateur
      </footer>
    </section>
  );
}
