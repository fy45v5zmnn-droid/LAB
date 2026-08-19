"use client";

import { useEffect, useMemo, useState } from "react";
import { SectionHeading } from "@/components/lab/ui/section-heading";
import { GlassCard } from "@/components/lab/ui/glass-card";
import { RingProgress } from "@/components/lab/ui/ring-progress";
import { PlanSettingsPanel } from "@/components/lab/plan/plan-settings-panel";
import { DayCard } from "@/components/lab/plan/day-card";
import { DayEditor } from "@/components/lab/plan/day-editor";
import { applySickDay, defaultPlanSettings, generatePlan, phaseLabel, replaceDaySessions, revertDayAdjustment, setDayStatus, toggleSessionDone, type IllnessSeverity } from "@/lib/lab/plan";
import { formatPaceSecPerKm, goalPaceSecPerKm } from "@/lib/lab/metrics";
import { isoDiffDays, isoWeekday, useLabState, todayISO, isoAddDays } from "@/lib/lab/store";
import type { DayStatus, PlanDay, PlanSession } from "@/lib/lab/types";

export function PlanPage() {
  const [settings, setSettings] = useLabState("plan-settings", defaultPlanSettings());
  const [days, setDays] = useLabState<PlanDay[]>("plan-days", []);
  const [editingDate, setEditingDate] = useState<string | null>(null);

  useEffect(() => {
    if (days.length === 0) {
      setDays(generatePlan(settings));
    }
    // Only auto-generate once, on first visit with no plan — deliberately not
    // reacting to settings changes here; regeneration is an explicit user action.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleRegenerate(next: typeof settings) {
    setSettings(next);
    setDays(generatePlan({ ...next, planStartISO: todayISO(), generatedAt: Date.now() }));
  }

  const today = todayISO();
  const daysToRace = isoDiffDays(today, settings.raceDateISO);
  const totalDays = Math.max(1, isoDiffDays(settings.planStartISO, settings.raceDateISO));
  const elapsed = Math.max(0, totalDays - Math.max(0, daysToRace));
  const progressPct = Math.min(100, Math.round((elapsed / totalDays) * 100));
  const goalPace = goalPaceSecPerKm(settings.goalTimeMin);

  const weeks = useMemo(() => {
    const groups = new Map<string, PlanDay[]>();
    for (const d of days) {
      const weekday = isoWeekday(d.date); // 0 = Sunday
      const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
      const weekStart = isoAddDays(d.date, mondayOffset);
      if (!groups.has(weekStart)) groups.set(weekStart, []);
      groups.get(weekStart)!.push(d);
    }
    return [...groups.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
  }, [days]);

  const editingDay = days.find((d) => d.date === editingDate);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeading title="Training plan" subtitle="Structured, but it bends when you need it to — mark a day sick and the taper protects itself." />

      <GlassCard accent="var(--lab-race)" className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-5">
          <RingProgress
            value={progressPct}
            accent="var(--lab-race)"
            label={<span className="lab-display lab-mono text-xl font-bold text-(--lab-ink)">{daysToRace <= 0 ? "🏁" : `${daysToRace}d`}</span>}
            sublabel={<span className="mt-0.5 text-[10px] uppercase tracking-wide text-(--lab-muted)">{daysToRace <= 0 ? "Race day" : "to go"}</span>}
          />
          <div>
            <h1 className="lab-display text-xl font-semibold text-(--lab-ink)">{settings.raceName}</h1>
            <p className="text-sm text-(--lab-ink-dim)">
              {settings.raceDateISO} · Goal {formatPaceSecPerKm(goalPace)} pace · {Math.floor(settings.goalTimeMin / 60)}:
              {String(settings.goalTimeMin % 60).padStart(2, "0")} target
            </p>
          </div>
        </div>
      </GlassCard>

      <PlanSettingsPanel settings={settings} onRegenerate={handleRegenerate} />

      <div className="flex flex-col gap-6">
        {weeks.map(([weekStart, weekDays]) => (
          <div key={weekStart} className="flex flex-col gap-3">
            <h3 className="text-xs font-medium uppercase tracking-wide text-(--lab-muted)">
              Week of {weekStart} · {phaseLabel(weekDays[0].phase)}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {weekDays.map((day) => (
                <DayCard
                  key={day.date}
                  day={day}
                  isToday={day.date === today}
                  onToggleSession={(sessionId) => setDays((prev) => toggleSessionDone(prev, day.date, sessionId))}
                  onEdit={() => setEditingDate(day.date)}
                  onSick={(severity: IllnessSeverity) => setDays((prev) => applySickDay(prev, day.date, severity))}
                  onRevert={() => setDays((prev) => revertDayAdjustment(prev, day.date))}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {editingDay && (
        <DayEditor
          day={editingDay}
          onClose={() => setEditingDate(null)}
          onSave={(status: DayStatus, sessions: PlanSession[]) => {
            setDays((prev) => replaceDaySessions(setDayStatus(prev, editingDay.date, status), editingDay.date, sessions));
          }}
        />
      )}
    </div>
  );
}
