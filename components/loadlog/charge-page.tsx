"use client";

import { useEffect, useState } from "react";
import { GlowCard } from "@/components/ui/spotlight-card";
import { EditableValue } from "./editable-value";

const monthly = [
  { label: "Août '26*", dur: "67:22", dist: "1197", tss: "3224", current: true },
  { label: "Juil '26", dur: "110:59", dist: "2280", tss: "5903" },
  { label: "Juin '26", dur: "95:53", dist: "1873", tss: "5532" },
  { label: "Mai '26", dur: "87:40", dist: "502", tss: "4486" },
  { label: "Avr '26", dur: "82:55", dist: "406", tss: "4169" },
  { label: "Mar '26", dur: "82:44", dist: "957", tss: "4303" },
  { label: "Fév '26", dur: "61:38", dist: "1056", tss: "2811" },
  { label: "Jan '26", dur: "37:59", dist: "304", tss: "1491" },
  { label: "Déc '25", dur: "47:34", dist: "964", tss: "2112" },
  { label: "Nov '25", dur: "34:46", dist: "268", tss: "12353" },
  { label: "Oct '25", dur: "36:51", dist: "656", tss: "13172" },
  { label: "Sep '25", dur: "34:42", dist: "1080", tss: "6646" },
  { label: "Août '25", dur: "57:41", dist: "1726", tss: "2568" },
];

const hrZones = [
  { l: "Z1", w: 88, c: "var(--ll-run)", v: "~140h" },
  { l: "Z2", w: 100, c: "#7fd858", v: "~150h" },
  { l: "Z3", w: 7, c: "var(--ll-rec-mid)", v: "~10h" },
  { l: "Z4-5", w: 2, c: "var(--ll-race)", v: "<2h" },
];
const powerZones = [
  { l: "Z1", w: 81, c: "var(--ll-bike)", v: "~65h" },
  { l: "Z2", w: 84, c: "#8f7aff", v: "~67h" },
  { l: "Z3", w: 100, c: "#7a63ff", v: "~80h" },
  { l: "Z4", w: 25, c: "var(--ll-rec-mid)", v: "~20h" },
  { l: "Z5-6", w: 10, c: "var(--ll-race)", v: "~16h" },
];

function Bar({ w, c }: { w: number; c: string }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = requestAnimationFrame(() => requestAnimationFrame(() => setWidth(w)));
    return () => cancelAnimationFrame(t);
  }, [w]);
  return (
    <div className="h-[9px] flex-1 overflow-hidden rounded-full bg-(--ll-panel-2)">
      <div className="h-full rounded-full" style={{ width: `${width}%`, background: c, transition: "width 1.1s cubic-bezier(.22,.9,.32,1)" }} />
    </div>
  );
}

function Section({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="mb-7">
      <div className="mb-3 flex items-baseline justify-between gap-2.5">
        <div className="ll-mono flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wide text-(--ll-text-dim) before:h-px before:w-3.5 before:bg-(--ll-signal) before:content-['']">
          {title}
        </div>
        <div className="ll-mono text-[10.5px] text-(--ll-faint)">{note}</div>
      </div>
      {children}
    </div>
  );
}

export function ChargePage() {
  return (
    <section>
      <div className="mb-6">
        <div className="ll-mono mb-2 text-[10.5px] uppercase tracking-wide text-(--ll-signal)">Analytics</div>
        <h2 className="ll-display text-[clamp(26px,5vw,38px)] uppercase leading-none tracking-tight">Charge &amp; forme</h2>
        <p className="mt-2 max-w-[58ch] text-[13.5px] leading-relaxed text-(--ll-muted)">
          Les chiffres qui bougent semaine après semaine sont éditables — clique sur une valeur pour la mettre à jour.
        </p>
      </div>

      <Section title="Vue d'ensemble COROS" note="18 juil – 17 août">
        <GlowCard customSize glowColor="green" className="w-full h-auto min-h-0 aspect-auto p-4">
          <div className="grid grid-cols-2 gap-3">
            <Stat label="HRV nocturne · moy." k="coros.hrv" v="55" unit="ms" />
            <Stat label="FC repos · moy." k="coros.rhr" v="44" unit="bpm" warn="⚠ dernière sync échouée" />
            <Stat label="Score sommeil · moy." k="coros.sleepScore" v="76" unit="/100" delta="▲ +3 vs 30j précédents (73)" />
            <Stat label="Durée sommeil · moy." k="coros.sleepDur" v="6h26" unit="min" delta="▲ vs 6h01 (30j précédents)" />
          </div>
          <div className="mt-4 border-t border-(--ll-line-soft) pt-4">
            <div className="ll-mono mb-2.5 text-[10px] uppercase tracking-wide text-(--ll-muted)">Répartition qualité du sommeil (29 nuits)</div>
            <QualityRow color="var(--ll-rec-hi)" label="Optimal (≥80)" w={52} days="15j" />
            <QualityRow color="var(--ll-rec-mid)" label="Productif (60–80)" w={31} days="9j" />
            <QualityRow color="var(--ll-rec-lo)" label="Faible (<60)" w={14} days="4j" />
            <div className="mt-3 flex flex-wrap gap-3.5 text-[11px] text-(--ll-muted)">
              <div>Meilleure nuit <b className="ll-mono text-(--ll-text)">91</b> · 21 &amp; 31 juil</div>
              <div>Plus basse <b className="ll-mono text-(--ll-text)">38</b> · 2 août</div>
            </div>
          </div>
        </GlowCard>
      </Section>

      <Section title="Forme actuelle" note="TrainingPeaks · 17 août">
        <GlowCard customSize glowColor="orange" className="w-full h-auto min-h-0 aspect-auto p-4">
          <div className="mb-4 flex gap-2.5">
            <FitBox label="Fatigue (ATL)" k="tp.atl" v="169" bg="#2a1119" color="#ff8fa8" />
            <FitBox label="Fitness (CTL)" k="tp.ctl" v="179" bg="#0d1c33" color="#7fb8ff" />
            <FitBox label="Forme (TSB)" k="tp.tsb" v="0" bg="#22240f" color="#ffd23f" />
          </div>
          <div className="mb-4 flex gap-2">
            <Ramp label="7j" k="tp.ramp7" v="−6" />
            <Ramp label="28j" k="tp.ramp28" v="+2" />
            <Ramp label="90j" k="tp.ramp90" v="+43" />
            <Ramp label="365j" k="tp.ramp365" v="+98" />
          </div>
          <div className="flex items-center justify-between gap-2.5 rounded-xl border border-(--ll-line) bg-(--ll-panel-2) px-3.5 py-3">
            <div>
              <div className="text-[13px] font-bold">🏁 Semi de Lausanne</div>
              <div className="ll-mono mt-0.5 text-[10.5px] text-(--ll-muted)">25 oct · 9 semaines</div>
            </div>
            <div className="ll-mono text-right text-[11px] leading-relaxed text-(--ll-muted)">
              CTL aujourd&apos;hui<br />
              <b className="text-(--ll-race) text-sm"><EditableValue storageKey="tp.ctlNow" defaultValue="179" /></b>
              {" → objectif ~"}
              <b className="text-(--ll-race) text-sm"><EditableValue storageKey="tp.ctlTarget" defaultValue="38" /></b>
            </div>
          </div>
        </GlowCard>
      </Section>

      <Section title="Historique mensuel" note="TrainingPeaks">
        <div className="rounded-2xl border border-(--ll-line) bg-(--ll-panel) p-4">
          <div className="overflow-x-auto">
            <table className="ll-mono w-full border-collapse whitespace-nowrap text-[11px]">
              <thead>
                <tr>
                  <th className="border-b border-(--ll-line) px-2.5 py-2 text-left text-[9.5px] font-semibold uppercase tracking-wide text-(--ll-muted)">Mois</th>
                  <th className="border-b border-(--ll-line) px-2.5 py-2 text-right text-[9.5px] font-semibold uppercase tracking-wide text-(--ll-muted)">Durée</th>
                  <th className="border-b border-(--ll-line) px-2.5 py-2 text-right text-[9.5px] font-semibold uppercase tracking-wide text-(--ll-muted)">Dist. km</th>
                  <th className="border-b border-(--ll-line) px-2.5 py-2 text-right text-[9.5px] font-semibold uppercase tracking-wide text-(--ll-muted)">TSS</th>
                </tr>
              </thead>
              <tbody>
                {monthly.map((m) => (
                  <tr key={m.label} className={m.current ? "text-(--ll-text)" : "text-(--ll-muted)"}>
                    <td className="border-b border-(--ll-line-soft) px-2.5 py-1.5 text-left font-bold text-(--ll-text)">{m.label}</td>
                    <td className="border-b border-(--ll-line-soft) px-2.5 py-1.5 text-right">
                      {m.current ? <EditableValue storageKey="m.aug.dur" defaultValue={m.dur} /> : m.dur}
                    </td>
                    <td className="border-b border-(--ll-line-soft) px-2.5 py-1.5 text-right">
                      {m.current ? <EditableValue storageKey="m.aug.dist" defaultValue={m.dist} /> : m.dist}
                    </td>
                    <td className="border-b border-(--ll-line-soft) px-2.5 py-1.5 text-right">
                      {m.current ? <EditableValue storageKey="m.aug.tss" defaultValue={m.tss} /> : m.tss}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ll-mono mt-2.5 text-[10px] text-(--ll-faint)">*mois en cours, éditable — les mois passés sont figés</div>
        </div>
      </Section>

      <Section title="Répartition de la charge" note="20 mai – 7 sept">
        <div className="rounded-2xl border border-(--ll-line) bg-(--ll-panel) p-4">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <div className="ll-mono mb-2.5 text-[10px] uppercase tracking-wide text-(--ll-muted)">Temps en zones FC</div>
              {hrZones.map((z, i) => (
                <ZoneRow key={i} {...z} k={`z.hr${i}`} />
              ))}
            </div>
            <div>
              <div className="ll-mono mb-2.5 text-[10px] uppercase tracking-wide text-(--ll-muted)">Temps en zones puissance (vélo)</div>
              {powerZones.map((z, i) => (
                <ZoneRow key={i} {...z} k={`z.p${i}`} />
              ))}
            </div>
          </div>
        </div>
      </Section>
    </section>
  );
}

function Stat({ label, k, v, unit, delta, warn }: { label: string; k: string; v: string; unit: string; delta?: string; warn?: string }) {
  return (
    <div className="rounded-xl border border-(--ll-line) bg-(--ll-panel-2) p-3">
      <div className="ll-mono mb-1.5 text-[9.5px] uppercase tracking-wide text-(--ll-muted)">{label}</div>
      <div className="ll-mono flex items-baseline gap-1.5 text-[19px] font-bold">
        <EditableValue storageKey={k} defaultValue={v} />
        <span className="text-[11px] font-normal text-(--ll-muted)">{unit}</span>
      </div>
      {delta && <div className="ll-mono mt-1 text-[10.5px] text-(--ll-run)">{delta}</div>}
      {warn && (
        <div className="ll-mono mt-1.5 inline-flex items-center gap-1 rounded-md border border-[#4a3314] bg-[#2a1c0e] px-1.5 py-0.5 text-[9.5px] text-(--ll-gym)">
          {warn}
        </div>
      )}
    </div>
  );
}
function QualityRow({ color, label, w, days }: { color: string; label: string; w: number; days: string }) {
  return (
    <div className="mb-2 flex items-center gap-2.5">
      <div className="h-2 w-2 flex-shrink-0 rounded-[2px]" style={{ background: color }} />
      <div className="w-[104px] flex-shrink-0 text-[11.5px] text-(--ll-muted)">{label}</div>
      <Bar w={w} c={color} />
      <div className="ll-mono w-7 flex-shrink-0 text-right text-[11px]">{days}</div>
    </div>
  );
}
function FitBox({ label, k, v, bg, color }: { label: string; k: string; v: string; bg: string; color: string }) {
  return (
    <div className="flex-1 rounded-xl border border-(--ll-line) p-3.5 text-center" style={{ background: bg }}>
      <div className="ll-display text-[26px] font-bold" style={{ color }}>
        <EditableValue storageKey={k} defaultValue={v} />
      </div>
      <div className="ll-mono mt-1 text-[9.5px] uppercase tracking-wide text-(--ll-muted)">{label}</div>
    </div>
  );
}
function Ramp({ label, k, v }: { label: string; k: string; v: string }) {
  const [val, setVal] = useState(v);
  const neg = /^[-−–]/.test(val.trim());
  return (
    <div className="flex-1 text-center">
      <div className={`ll-mono text-[15px] font-bold ${neg ? "text-(--ll-race)" : "text-(--ll-run)"}`}>
        <EditableValue storageKey={k} defaultValue={v} onSaved={setVal} />
      </div>
      <div className="ll-mono mt-0.5 text-[9px] text-(--ll-faint)">{label}</div>
    </div>
  );
}
function ZoneRow({ l, w, c, v, k }: { l: string; w: number; c: string; v: string; k: string }) {
  return (
    <div className="mb-1.5 flex items-center gap-2">
      <div className="ll-mono w-[52px] flex-shrink-0 text-[10.5px] text-(--ll-muted)">{l}</div>
      <Bar w={w} c={c} />
      <div className="ll-mono w-[50px] flex-shrink-0 text-right text-[10.5px] text-(--ll-text)">
        <EditableValue storageKey={k} defaultValue={v} />
      </div>
    </div>
  );
}
