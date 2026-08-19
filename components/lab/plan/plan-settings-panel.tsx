"use client";

import { useState } from "react";
import { RefreshCw, Settings2 } from "lucide-react";
import { GlassCard } from "@/components/lab/ui/glass-card";
import { Button } from "@/components/lab/ui/button";
import { Field, Input } from "@/components/lab/ui/field";
import type { PlanSettings } from "@/lib/lab/types";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface PlanSettingsPanelProps {
  settings: PlanSettings;
  onRegenerate: (settings: PlanSettings) => void;
}

export function PlanSettingsPanel({ settings, onRegenerate }: PlanSettingsPanelProps) {
  const [draft, setDraft] = useState(settings);
  const [open, setOpen] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(settings);

  return (
    <GlassCard accent="var(--lab-race)" className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex cursor-pointer items-center justify-between gap-2"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2 text-sm font-medium text-(--lab-ink)">
          <Settings2 className="h-4 w-4 text-(--lab-muted)" aria-hidden /> Race settings
        </span>
        <span className="text-xs text-(--lab-muted)">{open ? "Hide" : "Edit"}</span>
      </button>

      {open && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label="Race name" htmlFor="race-name">
            <Input id="race-name" value={draft.raceName} onChange={(e) => setDraft((d) => ({ ...d, raceName: e.target.value }))} />
          </Field>
          <Field label="Race date" htmlFor="race-date">
            <Input
              id="race-date"
              type="date"
              value={draft.raceDateISO}
              onChange={(e) => setDraft((d) => ({ ...d, raceDateISO: e.target.value }))}
            />
          </Field>
          <Field label="Goal time (min)" htmlFor="goal-time" hint="e.g. 120 = 2:00:00">
            <Input
              id="goal-time"
              type="number"
              min={45}
              value={draft.goalTimeMin}
              onChange={(e) => setDraft((d) => ({ ...d, goalTimeMin: Number(e.target.value) || d.goalTimeMin }))}
            />
          </Field>
          <Field label="Long run day" htmlFor="long-run-day">
            <select
              id="long-run-day"
              value={draft.longRunWeekday}
              onChange={(e) => setDraft((d) => ({ ...d, longRunWeekday: Number(e.target.value) }))}
              className="w-full cursor-pointer rounded-xl border border-(--lab-line) bg-white/5 px-3 py-2 text-sm text-(--lab-ink) outline-none focus:border-(--lab-teal)"
            >
              {WEEKDAYS.map((w, i) => (
                <option key={w} value={i}>
                  {w}
                </option>
              ))}
            </select>
          </Field>
          <div className="col-span-2 flex items-end justify-end gap-2 sm:col-span-4">
            <Button
              type="button"
              variant="primary"
              disabled={!dirty}
              onClick={() => {
                onRegenerate(draft);
                setOpen(false);
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Regenerate plan
            </Button>
          </div>
          <p className="col-span-2 text-xs text-(--lab-muted) sm:col-span-4">
            Regenerating rebuilds every day from today to race day using this plan&apos;s rules — any manual edits or sick-day adjustments you&apos;ve made will be replaced.
          </p>
        </div>
      )}
    </GlassCard>
  );
}
