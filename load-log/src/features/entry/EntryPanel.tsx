import { useEffect, useState } from "react";
import { Sheet } from "../../components/ui/Sheet";
import type { DayEntry } from "../../lib/storage";
import { shortDate } from "../../lib/metrics";
import { resolveDay } from "../../lib/plan";

interface EntryPanelProps {
  open: boolean;
  date: string;
  existing?: DayEntry;
  onClose: () => void;
  onSave: (entry: DayEntry) => void;
}

interface FormState {
  recovery: string;
  sleep: string;
  hrv: string;
  rhr: string;
  rpe: string;
  notes: string;
  completed: boolean;
}

const EMPTY: FormState = { recovery: "", sleep: "", hrv: "", rhr: "", rpe: "", notes: "", completed: false };

function toForm(entry?: DayEntry): FormState {
  if (!entry) return EMPTY;
  const s = (n?: number) => (typeof n === "number" ? String(n) : "");
  return {
    recovery: s(entry.recovery),
    sleep: s(entry.sleep),
    hrv: s(entry.hrv),
    rhr: s(entry.rhr),
    rpe: s(entry.rpe),
    notes: entry.notes ?? "",
    completed: entry.completed ?? false,
  };
}

export function EntryPanel({ open, date, existing, onClose, onSave }: EntryPanelProps) {
  const [form, setForm] = useState<FormState>(EMPTY);

  useEffect(() => {
    // Re-seeds the form when the panel opens on a different day.
    // oxlint-disable-next-line react/set-state-in-effect
    if (open) setForm(toForm(existing));
  }, [open, date, existing]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  function submit() {
    const num = (v: string) => {
      const n = parseFloat(v);
      return v.trim() === "" || Number.isNaN(n) ? undefined : n;
    };
    onSave({
      date,
      recovery: num(form.recovery),
      sleep: num(form.sleep),
      hrv: num(form.hrv),
      rhr: num(form.rhr),
      rpe: num(form.rpe),
      completed: form.completed,
      notes: form.notes.trim() || undefined,
    });
    onClose();
  }

  const { day, week } = resolveDay(date);
  const planned = day.sessions.map((s) => s.title).join(" · ");

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={shortDate(date)}
      subtitle={`${week.label} · ${week.phase}`}
      footer={
        <div className="flex gap-2">
          <button onClick={submit} className="btn-grad grad-bg flex-1 py-2.5 text-[13px]">
            Enregistrer
          </button>
          <button onClick={onClose} className="btn-ghost flex-1 py-2.5 text-[13px]">
            Annuler
          </button>
        </div>
      }
    >
      {planned && (
        <div className="glass-inset mb-5 px-3.5 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted">Prévu</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">{planned}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Récupération" unit="%" value={form.recovery} onChange={(v) => set("recovery", v)} min={0} max={100} />
        <Field label="Sommeil" unit="h" value={form.sleep} onChange={(v) => set("sleep", v)} step="0.1" min={0} max={16} />
        <Field label="HRV" unit="ms" value={form.hrv} onChange={(v) => set("hrv", v)} min={0} max={300} />
        <Field label="FC repos" unit="bpm" value={form.rhr} onChange={(v) => set("rhr", v)} min={20} max={140} />
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">
        Laisse « Récupération » vide pour qu&apos;elle soit estimée à partir des trois autres.
      </p>

      <div className="mt-5">
        <label className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
          Ressenti de séance (RPE)
        </label>
        <div className="mt-2 grid grid-cols-10 gap-1">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
            const on = form.rpe === String(n);
            return (
              <button
                key={n}
                onClick={() => set("rpe", on ? "" : String(n))}
                aria-pressed={on}
                className={`rounded-lg py-2 text-[11px] font-semibold transition-all duration-200 ${
                  on ? "grad-bg text-white shadow-sm" : "glass-inset text-ink-muted hover:text-ink"
                }`}
              >
                {n}
              </button>
            );
          })}
        </div>
      </div>

      <label className="mt-5 flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={form.completed}
          onChange={(e) => set("completed", e.target.checked)}
          className="size-4 accent-[var(--color-accent-violet)]"
        />
        <span className="text-[13px] text-ink">Séance du jour réalisée</span>
      </label>

      <div className="mt-5">
        <label className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted">Notes</label>
        <textarea
          value={form.notes}
          onChange={(e) => set("notes", e.target.value)}
          rows={3}
          placeholder="Sensations, gêne, sommeil haché…"
          className="glass-inset mt-2 w-full resize-y px-3 py-2.5 text-[13px] text-ink outline-none placeholder:text-ink-faint focus:border-accent-violet"
        />
      </div>
    </Sheet>
  );
}

function Field({
  label,
  unit,
  value,
  onChange,
  step,
  min,
  max,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  step?: string;
  min?: number;
  max?: number;
}) {
  return (
    <div>
      <label className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
        {label} <span className="text-ink-faint">({unit})</span>
      </label>
      <input
        type="number"
        inputMode="decimal"
        step={step}
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="glass-inset mt-1.5 w-full px-3 py-2.5 text-[14px] font-medium text-ink outline-none transition-colors duration-200 focus:border-accent-violet"
      />
    </div>
  );
}
