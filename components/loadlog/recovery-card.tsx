"use client";

import { useEffect, useState } from "react";
import { GlowCard } from "@/components/ui/spotlight-card";
import { RingProgress } from "./ring-progress";
import { Sparkline } from "./sparkline";
import {
  type DatedRecovery,
  clearRecoveryHistory,
  loadRecoveryHistory,
  saveRecoveryEntry,
  todayISO,
} from "@/lib/loadlog/engine";

function recColor(pct: number | null | undefined): string {
  if (pct == null) return "var(--ll-line-soft)";
  if (pct >= 67) return "var(--ll-rec-hi)";
  if (pct >= 34) return "var(--ll-rec-mid)";
  return "var(--ll-rec-lo)";
}
function fmt(n: number | null | undefined, unit: string): string {
  return n === undefined || n === null ? "—" : n + unit;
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
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHrv(today && today.hrv != null ? String(today.hrv) : today ? "" : "72");
      setRhr(today && today.rhr != null ? String(today.rhr) : today ? "" : "45");
      setSleepH(today && today.sleepH != null ? String(today.sleepH) : today ? "" : "6.5");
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

  return (
    <GlowCard customSize glowColor="blue" className="w-full h-auto min-h-0 aspect-auto p-4">
      {!mounted ? (
        <div className="text-[12.5px] text-(--ll-faint)">Chargement…</div>
      ) : (
        <>
          <div className="flex items-center gap-4">
            <RingProgress
              value={today && today.recovery != null ? today.recovery : null}
              color={recColor(today?.recovery)}
              label="% récup"
              sublabel="pas de donnée"
            />
            <div className="grid flex-1 grid-cols-3 gap-2.5">
              <div>
                <div className="ll-mono text-lg font-semibold">{today ? fmt(today.hrv, " ms") : "—"}</div>
                <div className="mt-0.5 text-[9.5px] uppercase tracking-wide text-(--ll-muted)">HRV</div>
              </div>
              <div>
                <div className="ll-mono text-lg font-semibold">{today ? fmt(today.rhr, " bpm") : "—"}</div>
                <div className="mt-0.5 text-[9.5px] uppercase tracking-wide text-(--ll-muted)">FC repos</div>
              </div>
              <div>
                <div className="ll-mono text-lg font-semibold">{today ? fmt(today.sleepH, "h") : "—"}</div>
                <div className="mt-0.5 text-[9.5px] uppercase tracking-wide text-(--ll-muted)">Sommeil</div>
              </div>
            </div>
          </div>

          {!today && (
            <div className="mt-3 text-[12.5px] leading-relaxed text-(--ll-faint)">
              TrainingPeaks a déjà 72ms HRV / 45bpm FC repos / 6.52h sommeil pour ce matin — pré-rempli ci-dessous, confirme pour l&apos;enregistrer.
            </div>
          )}

          <div className="mt-4 flex gap-2">
            <button
              onClick={() => setOpen((o) => !o)}
              className="ll-mono flex-1 rounded-[11px] border border-(--ll-line) bg-(--ll-signal) px-0 py-2.5 text-[12.5px] font-semibold text-[#031521] transition hover:brightness-110"
            >
              {today ? "Modifier aujourd'hui" : "Ajouter aujourd'hui"}
            </button>
            {history.length > 0 && (
              <button
                onClick={clearAll}
                className="ll-mono flex-1 rounded-[11px] border border-(--ll-line) bg-transparent px-0 py-2.5 text-[12.5px] font-semibold text-(--ll-muted) transition hover:border-[#3a4456]"
              >
                Effacer historique
              </button>
            )}
          </div>

          {open && (
            <div className="mt-4 border-t border-(--ll-line-soft) pt-4">
              <div className="grid grid-cols-2 gap-2.5">
                <Field label="HRV (ms)" value={hrv} onChange={setHrv} />
                <Field label="FC repos (bpm)" value={rhr} onChange={setRhr} />
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <Field label="Sommeil (h)" value={sleepH} onChange={setSleepH} step="0.1" />
                <Field label="Récup COROS (%)" value={recovery} onChange={setRecovery} />
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={save}
                  className="ll-mono flex-1 rounded-[11px] border border-(--ll-line) bg-(--ll-signal) px-0 py-2.5 text-[12.5px] font-semibold text-[#031521] transition hover:brightness-110"
                >
                  Enregistrer
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="ll-mono flex-1 rounded-[11px] border border-(--ll-line) bg-transparent px-0 py-2.5 text-[12.5px] font-semibold text-(--ll-muted)"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}

          {history.length >= 2 && (
            <div className="mt-4 border-t border-(--ll-line-soft) pt-3.5">
              <div className="ll-mono mb-2 text-[10px] uppercase tracking-wide text-(--ll-muted)">
                Tendance ({history.length} derniers jours saisis)
              </div>
              <div className="mb-2 flex items-center gap-2.5">
                <div className="ll-mono w-14 text-[10px] text-(--ll-muted)">HRV</div>
                <Sparkline values={hrvVals} color="#4ee0a0" />
              </div>
              <div className="flex items-center gap-2.5">
                <div className="ll-mono w-14 text-[10px] text-(--ll-muted)">Sommeil</div>
                <Sparkline values={sleepVals} color="#b39bff" />
              </div>
            </div>
          )}
        </>
      )}
    </GlowCard>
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
      <label className="ll-mono mb-1.5 block text-[10.5px] uppercase tracking-wide text-(--ll-muted)">{label}</label>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="ll-mono w-full rounded-[10px] border border-(--ll-line) bg-(--ll-panel-2) px-3 py-2.5 text-sm text-(--ll-text) outline-none focus:border-(--ll-signal)"
      />
    </div>
  );
}
