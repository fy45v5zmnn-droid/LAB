"use client";

import { BlackHoleHeroSection } from "@/components/ui/blackhole-hero-section";
import { RecoveryCard } from "./recovery-card";
import { FeelCard } from "./feel-card";
import { AdaptBanner } from "./adapt-banner";
import type { AdaptWindow } from "@/lib/loadlog/engine";

export function HomePage({ sig, onRefresh, onDismiss }: { sig: AdaptWindow; onRefresh: () => void; onDismiss: () => void }) {
  return (
    <section>
      <header className="relative mb-7 -mx-5 h-[46vh] min-h-[280px] overflow-hidden sm:mx-0 sm:rounded-3xl sm:border sm:border-(--ll-line-soft)">
        <BlackHoleHeroSection
          focus={[0.74, 0.42]}
          scrim="left"
          scrimStrength={0.85}
          distance={22}
          elevation={-6}
          fov={46}
          glow={0.9}
          steps={260}
          resolution={0.65}
          hotColor="#eaf4ff"
          midColor="#5cc8ff"
          coolColor="#1c3a52"
          className="h-full w-full"
        >
          <div className="flex h-full flex-col justify-end p-6 sm:p-8">
            <div className="ll-mono mb-3 flex items-center gap-2.5 text-[11px] uppercase tracking-[.22em] text-white/60">
              <span className="ll-motion-safe relative h-2 w-2">
                <i className="absolute inset-0 rounded-full bg-(--ll-run) shadow-[0_0_10px_var(--ll-run)]" />
                <i
                  className="ll-motion-safe absolute -inset-1.5 rounded-full border border-(--ll-run)"
                  style={{ animation: "ll-ring 2.4s ease-out infinite" }}
                />
              </span>
              LOAD LOG
            </div>
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <h1 className="ll-display text-[clamp(30px,6vw,48px)] font-bold uppercase leading-[0.98] tracking-tight text-white text-wrap-balance">
                  Récup &amp;
                  <br />
                  entraînement
                </h1>
                <p className="mt-2.5 max-w-[46ch] text-[14px] leading-relaxed text-white/60">
                  Plan complet jusqu&apos;au Semi de Lausanne. Ton feedback du jour ajuste les prochaines séances si besoin.
                </p>
              </div>
              <div className="border-l border-white/15 pl-4 text-right">
                <div className="ll-display ll-mono text-[clamp(32px,7vw,54px)] font-bold leading-[0.9] text-(--ll-signal) [text-shadow:0_0_40px_var(--ll-signal-glow)]">
                  J–69
                </div>
                <div className="ll-mono mt-1.5 text-[10.5px] uppercase tracking-wide text-white/60">avant le départ</div>
                <div className="mt-0.5 text-xs font-semibold text-white/80">🏁 Semi de Lausanne · 25 oct</div>
              </div>
            </div>
          </div>
        </BlackHoleHeroSection>
      </header>

      <AdaptBanner sig={sig} onDismiss={onDismiss} />

      <div className="mb-8">
        <div className="mb-3 flex items-baseline justify-between gap-2.5">
          <div className="ll-mono flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wide text-(--ll-text-dim) before:h-px before:w-3.5 before:bg-(--ll-signal) before:content-['']">
            Aujourd&apos;hui
          </div>
          <div className="ll-mono text-[10.5px] text-(--ll-faint)">saisie manuelle</div>
        </div>
        <RecoveryCard onChange={onRefresh} />
      </div>

      <div className="mb-8">
        <div className="mb-3 flex items-baseline justify-between gap-2.5">
          <div className="ll-mono flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wide text-(--ll-text-dim) before:h-px before:w-3.5 before:bg-(--ll-signal) before:content-['']">
            Comment tu te sens
          </div>
          <div className="ll-mono text-[10.5px] text-(--ll-faint)">influence le plan</div>
        </div>
        <FeelCard onChange={onRefresh} />
      </div>

      <footer className="ll-mono mt-6 text-center text-[10.5px] leading-relaxed text-(--ll-faint)">
        RÉCUP &amp; FEEDBACK : SAISIE PERSO, STOCKÉS LOCALEMENT DANS CE NAVIGATEUR
      </footer>
    </section>
  );
}
