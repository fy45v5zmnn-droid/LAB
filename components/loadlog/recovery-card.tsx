"use client";

import { useEffect, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { GlowCard } from "@/components/ui/spotlight-card";
import { RingProgress } from "./ring-progress";
import { Sparkline } from "./sparkline";
import { athlete } from "@/lib/loadlog/plan";
import {
  type DatedRecovery,
  clearRecoveryHistory,
  loadRecoveryHistory,
  saveRecoveryEntry,
  todayISO,
} from "@/lib/loadlog/engine";

function recColor(pct: number | null | undefined): string {
  if (pct == null) return "rgba(255,255,255,0.1)";
  if (pct >= 67) return "var(--ll-good)";
  if (pct >= 34) return "var(--ll-warn)";
  return "var(--ll-bad)";
}
function fmt(n: number | null | undefined, unit: string): string {
  return n === undefined || n === null ? "—" : n + unit;
}

/** The plan's own red flag: resting HR above 50 two mornings running. */
function rhrFlag(history: DatedRecovery[]): boolean {
  const last2 = history.filter((h) => h.rhr != null).slice(-2);
  return last2.length === 2 && last2.every((h) => (h.rhr as number) > 50);
}

export function RecoveryCard({ onChange }: { onChange?: () => void }) {
  const [history, setHistory] = useState<DatedRecovery[]>([]);
  const [open, setOpen] = useState(false);
  const [hrv, setHrv] = useState("");
  const [rhr, setRhr] = useState("");
  const [sleepH, setSleepH] = useState("");
  const [recovery, setRecovery] = useState("");
  const [mounted, setMounted] = useState(false);

  const today = history.find((h) => h.date === todayISO());

  function refresh() {
    setHistory(loadRecoveryHistory());
  }
  useEffect(() => {
    // Mount-only hydration from localStorage — must happen after the first
    // client render or SSR/client markup would mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    setMounted(true);
  }, []);
  useEffect(() => {
    if (open) {
      // Defaults come from the athlete's own baselines in the plan.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHrv(today && today.hrv != null ? String(today.hrv) : "");
      setRhr(today && today.rhr != null ? String(today.rhr) : today ? "" : String(athlete.hrRest));
      setSleepH(today && today.sleepH != null ? String(today.sleepH) : today ? "" : String(athlete.startState.sleepAvgHours));
      setRecovery(today && today.recovery != null ? String(today.recovery) : "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function save() {
    const num = (v: string) => (v === "" ? null : parseFloat(v));
    saveRecoveryEntry({ hrv: num(hrv), rhr: num(rhr), sleepH: num(sleepH), recovery: num(recovery) });
    refresh();
    setOpen(false);
    onChange?.();
  }
  function clearAll() {
    if (!confirm("Effacer tout ton historique de récup ?")) return;
    clearRecoveryHistory();
    refresh();
  }

  const hrvVals = history.filter((h) => h.hrv != null).map((h) => h.hrv as number);
  const sleepVals = history.filter((h) => h.sleepH != null).map((h) => h.sleepH as number);
  const flagged = rhrFlag(history);

  return (
    <GlowCard customSize glowColor="blue" className="ll-glass w-full h-auto min-h-0 aspect-auto p-5">
      {!mounted ? (
        <div className="text-[12.5px] text-(--ll-faint)">Chargement…</div>
      ) : (
        <>
          <div className="flex items-center gap-5">
            <RingProgress
              value={today && today.recovery != null ? today.recovery : null}
              color={recColor(today?.recovery)}
              label="% récup"
              sublabel="à saisir"
            />
            <div className="flex flex-1 flex-wrap gap-x-8 gap-y-4">
              <Metric label="HRV" value={today ? fmt(today.hrv, "") : "—"} unit="ms" />
              <Metric label="FC repos" value={today ? fmt(today.rhr, "") : "—"} unit="bpm" />
              <Metric label="Sommeil" value={today ? fmt(today.sleepH, "") : "—"} unit="h" />
            </div>
          </div>

          {flagged && (
            <div
              className="mt-4 flex items-start gap-2.5 rounded-[var(--ll-r-sm)] px-3 py-2.5 text-[11.5px] leading-relaxed"
              style={{ background: "rgba(230,103,103,0.1)", border: "1px solid rgba(230,103,103,0.35)", color: "#f0a9a9" }}
            >
              <TriangleAlert className="mt-px size-3.5 flex-shrink-0" strokeWidth={2} />
              <span>
                Feu rouge : FC repos au-dessus de 50 sur 2 matins consécutifs. Deux feux rouges sur quatre et la séance
                qualité de la semaine saute.
              </span>
            </div>
          )}

          {!today && (
            <p className="mt-4 text-[12.5px] leading-relaxed text-(--ll-muted)">
              Rien pour ce matin. Repères de départ : FC repos {athlete.hrRest} bpm, sommeil{" "}
              {athlete.startState.sleepAvgHours} h — cible {7.5} h.
            </p>
          )}

          <div className="mt-4 flex gap-2">
            <button
              onClick={() => setOpen((o) => !o)}
              className="ll-mono flex-1 rounded-full px-4 py-2.5 text-[12px] font-semibold text-[#04212f] transition hover:brightness-110"
              style={{ background: "var(--ll-signal)" }}
            >
              {today ? "Modifier" : "Saisir ce matin"}
            </button>
            {history.length > 0 && (
              <button
                onClick={clearAll}
                className="ll-mono rounded-full border border-(--ll-line) px-4 py-2.5 text-[12px] font-semibold text-(--ll-muted) transition hover:border-(--ll-line-strong) hover:text-(--ll-text-dim)"
              >
                Effacer
              </button>
            )}
          </div>

          {open && (
            <div className="mt-4 border-t border-(--ll-line-soft) pt-4">
              <div className="grid grid-cols-2 gap-2.5">
                <Field label="HRV (ms)" value={hrv} onChange={setHrv} />
                <Field label="FC repos (bpm)" value={rhr} onChange={setRhr} />
                <Field label="Sommeil (h)" value={sleepH} onChange={setSleepH} step="0.1" />
                <Field label="Récup (%)" value={recovery} onChange={setRecovery} />
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={save}
                  className="ll-mono flex-1 rounded-full px-4 py-2.5 text-[12px] font-semibold text-[#04212f] transition hover:brightness-110"
                  style={{ background: "var(--ll-signal)" }}
                >
                  Enregistrer
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="ll-mono flex-1 rounded-full border border-(--ll-line) px-4 py-2.5 text-[12px] font-semibold text-(--ll-muted) transition hover:border-(--ll-line-strong)"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}

          {history.length >= 2 && (
            <div className="mt-4 border-t border-(--ll-line-soft) pt-4">
              <div className="ll-mono mb-2.5 text-[9.5px] uppercase tracking-[0.14em] text-(--ll-faint)">
                Tendance · {history.length} jours saisis
              </div>
              <TrendRow label="HRV" values={hrvVals} color="var(--ll-run)" />
              <TrendRow label="Sommeil" values={sleepVals} color="var(--ll-bike)" />
            </div>
          )}
        </>
      )}
    </GlowCard>
  );
}

function Metric({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div>
      <div className="ll-num flex items-baseline gap-1 text-[20px] font-semibold leading-none">
        {value}
        {value !== "—" && <span className="ll-mono text-[10px] font-normal text-(--ll-muted)">{unit}</span>}
      </div>
      <div className="ll-mono mt-1.5 text-[9px] uppercase tracking-[0.14em] text-(--ll-muted)">{label}</div>
    </div>
  );
}

function TrendRow({ label, values, color }: { label: string; values: number[]; color: string }) {
  return (
    <div className="mb-2 flex items-center gap-3 last:mb-0">
      <div className="ll-mono w-14 flex-shrink-0 text-[10px] text-(--ll-muted)">{label}</div>
      <Sparkline values={values} color={color} />
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  step,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  step?: string;
}) {
  return (
    <div>
      <label className="ll-mono mb-1.5 block text-[9.5px] uppercase tracking-[0.12em] text-(--ll-muted)">{label}</label>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="ll-mono ll-inset w-full rounded-[var(--ll-r-sm)] px-3 py-2.5 text-sm text-(--ll-text) outline-none transition focus:border-(--ll-signal-line)"
      />
    </div>
  );
}
