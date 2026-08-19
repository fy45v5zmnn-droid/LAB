import { useEffect, useState } from "react";
import { SlidePanel } from "../ui/SlidePanel";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { todayISO } from "../../lib/date";
import { paceFrom } from "../../lib/metrics";

const RPE_LABELS = {
  1: "Very easy", 2: "Easy", 3: "Light", 4: "Moderate", 5: "Somewhat hard",
  6: "Hard", 7: "Very hard", 8: "Severe", 9: "Maximal", 10: "All out",
};

const ACTIVITY_TYPES = ["Run", "Ride", "Workout", "Walk", "Swim"];

const emptyForm = {
  date: todayISO(),
  recovery: "",
  sleepHours: "",
  hrv: "",
  restingHr: "",
  rpe: "",
  notes: "",
  addActivity: false,
  actType: "Run",
  actName: "",
  actDistanceKm: "",
  actDurationMin: "",
  actElevationM: "",
};

function Field({ label, hint, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-semibold text-ink-soft">{label}</span>
      {children}
      {hint && <span className="text-[11px] text-ink-faint">{hint}</span>}
    </label>
  );
}

export function EntryPanel({ open, onClose, onSave, onAddActivity, existing }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState(null);

  // Load the selected day's values whenever the panel opens.
  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm({
      ...emptyForm,
      date: existing?.date || todayISO(),
      recovery: existing?.recovery ?? "",
      sleepHours: existing?.sleepHours ?? "",
      hrv: existing?.hrv ?? "",
      restingHr: existing?.restingHr ?? "",
      rpe: existing?.rpe ?? "",
      notes: existing?.notes ?? "",
    });
  }, [open, existing]);

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const num = (v) => (v === "" || v == null ? undefined : Number(v));

  function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (!form.date) {
      setError("Pick a date for this entry.");
      return;
    }
    const recovery = num(form.recovery);
    if (recovery != null && (recovery < 0 || recovery > 100)) {
      setError("Recovery should be between 0 and 100.");
      return;
    }
    const sleep = num(form.sleepHours);
    if (sleep != null && (sleep < 0 || sleep > 24)) {
      setError("Sleep hours should be between 0 and 24.");
      return;
    }

    onSave({
      date: form.date,
      recovery,
      sleepHours: sleep,
      hrv: num(form.hrv),
      restingHr: num(form.restingHr),
      rpe: num(form.rpe),
      notes: form.notes.trim() || undefined,
      source: "manual",
    });

    if (form.addActivity) {
      const distanceKm = num(form.actDistanceKm) || 0;
      const durationMin = num(form.actDurationMin) || 0;
      if (durationMin > 0) {
        onAddActivity({
          date: form.date,
          type: form.actType,
          name: form.actName.trim() || form.actType,
          distanceKm,
          durationMin,
          elevationM: num(form.actElevationM) || 0,
          paceSecPerKm: distanceKm > 0 ? Math.round(paceFrom(distanceKm, durationMin)) : undefined,
          source: "manual",
        });
      }
    }

    onClose();
  }

  return (
    <SlidePanel
      open={open}
      onClose={onClose}
      title={existing ? "Edit day" : "Log a day"}
      subtitle="Recovery and how it felt. Strava covers the activity data it can."
      footer={
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          {/* `form` links this to the form below, which lives outside the
              footer — so Enter and this button share one submit path. */}
          <Button variant="primary" type="submit" form="entry-form" className="flex-1">
            <Icon name="check" className="size-4" />
            Save
          </Button>
        </div>
      }
    >
      <form id="entry-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="Date">
          <input type="date" className="field" value={form.date} onChange={set("date")} required />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Recovery %" hint="Leave blank to derive it">
            <input
              type="number"
              inputMode="numeric"
              min="0"
              max="100"
              placeholder="72"
              className="field tnum"
              value={form.recovery}
              onChange={set("recovery")}
            />
          </Field>
          <Field label="Sleep (h)">
            <input
              type="number"
              inputMode="decimal"
              min="0"
              max="24"
              step="0.1"
              placeholder="7.5"
              className="field tnum"
              value={form.sleepHours}
              onChange={set("sleepHours")}
            />
          </Field>
          <Field label="HRV (ms)">
            <input
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="62"
              className="field tnum"
              value={form.hrv}
              onChange={set("hrv")}
            />
          </Field>
          <Field label="Resting HR (bpm)">
            <input
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="48"
              className="field tnum"
              value={form.restingHr}
              onChange={set("restingHr")}
            />
          </Field>
        </div>

        <Field
          label="Session RPE"
          hint={form.rpe ? RPE_LABELS[Number(form.rpe)] : "How hard today's session felt, 1–10"}
        >
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
              const active = Number(form.rpe) === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, rpe: active ? "" : String(n) }))}
                  aria-pressed={active}
                  className={
                    active
                      ? "gradient-bg size-9 cursor-pointer rounded-xl text-sm font-bold text-white shadow-[0_4px_12px_-4px_rgba(139,92,246,0.8)] transition-transform duration-200"
                      : "size-9 cursor-pointer rounded-xl border border-ink/10 bg-white/70 text-sm font-semibold text-ink-soft transition-all duration-200 hover:border-ink/20 hover:bg-white"
                  }
                >
                  {n}
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="Notes">
          <textarea
            rows={3}
            className="field resize-y"
            placeholder="Legs heavy on the first climb, settled after 20 min…"
            value={form.notes}
            onChange={set("notes")}
          />
        </Field>

        <div className="rounded-2xl border border-ink/8 bg-white/45 p-4">
          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={form.addActivity}
              onChange={set("addActivity")}
              className="size-4 cursor-pointer accent-[var(--color-grad-2)]"
            />
            <span className="text-[13px] font-semibold text-ink-soft">
              Add a session by hand
            </span>
          </label>

          {form.addActivity && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Field label="Type">
                <select className="field" value={form.actType} onChange={set("actType")}>
                  {ACTIVITY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Name">
                <input
                  className="field"
                  placeholder="Morning run"
                  value={form.actName}
                  onChange={set("actName")}
                />
              </Field>
              <Field label="Distance (km)">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.1"
                  className="field tnum"
                  value={form.actDistanceKm}
                  onChange={set("actDistanceKm")}
                />
              </Field>
              <Field label="Duration (min)">
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  className="field tnum"
                  value={form.actDurationMin}
                  onChange={set("actDurationMin")}
                />
              </Field>
              <Field label="Elevation (m)">
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  className="field tnum"
                  value={form.actElevationM}
                  onChange={set("actElevationM")}
                />
              </Field>
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-1.5 text-sm font-medium text-bad">
            <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        )}

      </form>
    </SlidePanel>
  );
}
