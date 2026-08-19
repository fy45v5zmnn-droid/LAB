"use client";

import { useState } from "react";
import { Pencil, RotateCcw, Thermometer } from "lucide-react";
import { GlassCard } from "@/components/lab/ui/glass-card";
import { Pill } from "@/components/lab/ui/pill";
import type { PlanDay } from "@/lib/lab/types";
import { SESSION_ACCENT, SESSION_ICON, STATUS_META } from "@/components/lab/plan/plan-shared";
import { phaseLabel, type IllnessSeverity } from "@/lib/lab/plan";
import { cn } from "@/lib/utils";

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface DayCardProps {
  day: PlanDay;
  isToday: boolean;
  onToggleSession: (sessionId: string) => void;
  onEdit: () => void;
  onSick: (severity: IllnessSeverity) => void;
  onRevert: () => void;
}

export function DayCard({ day, isToday, onToggleSession, onEdit, onSick, onRevert }: DayCardProps) {
  const [sickMenuOpen, setSickMenuOpen] = useState(false);
  const weekday = WEEKDAY_SHORT[new Date(`${day.date}T00:00:00Z`).getUTCDay()];
  const status = STATUS_META[day.status];
  const dayNum = day.date.slice(8, 10);

  return (
    <GlassCard
      accent={isToday ? "var(--lab-violet)" : status.accent}
      tight
      className={cn("flex flex-col gap-2.5", isToday && "ring-1 ring-(--lab-violet)/50")}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 flex-col items-center justify-center rounded-lg bg-white/6 leading-none">
            <span className="text-[9px] uppercase text-(--lab-muted)">{weekday}</span>
            <span className="lab-mono text-sm font-semibold text-(--lab-ink)">{dayNum}</span>
          </div>
          <div>
            <p className="text-xs text-(--lab-muted)">{phaseLabel(day.phase)}</p>
            {isToday && <p className="text-xs font-medium text-(--lab-violet)">Today</p>}
          </div>
        </div>
        <Pill accent={status.accent}>{status.label}</Pill>
      </div>

      <ul className="flex flex-col gap-1.5">
        {day.sessions.map((s) => {
          const Icon = SESSION_ICON[s.type];
          const accent = SESSION_ACCENT[s.type];
          return (
            <li key={s.id} className="flex items-start gap-2 rounded-lg bg-white/4 px-2.5 py-2">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md" style={{ background: `color-mix(in oklab, ${accent} 20%, transparent)`, color: accent }}>
                <Icon className="h-3.5 w-3.5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn("text-sm font-medium text-(--lab-ink)", s.done && "line-through opacity-60")}>{s.title}</p>
                {s.detail && <p className="text-xs text-(--lab-ink-dim)">{s.detail}</p>}
              </div>
              {day.status !== "sick" && s.type !== "rest" && (
                <input
                  type="checkbox"
                  checked={!!s.done}
                  onChange={() => onToggleSession(s.id)}
                  aria-label={`Mark ${s.title} done`}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-(--lab-good)"
                />
              )}
            </li>
          );
        })}
      </ul>

      {day.adjustedReason && (
        <p className="flex items-center gap-1 text-xs text-(--lab-warning)">
          <Thermometer className="h-3 w-3" aria-hidden /> {day.adjustedReason}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        <div className="relative">
          <button
            type="button"
            onClick={() => setSickMenuOpen((v) => !v)}
            className="cursor-pointer rounded-full border border-(--lab-line) px-2.5 py-1 text-xs text-(--lab-ink-dim) transition-colors hover:bg-white/8"
          >
            I&apos;m sick
          </button>
          {sickMenuOpen && (
            <div className="lab-glass lab-glass-tight absolute left-0 top-8 z-20 flex w-40 flex-col gap-1 p-2 text-xs">
              <button
                type="button"
                className="cursor-pointer rounded-lg px-2 py-1.5 text-left text-(--lab-ink-dim) hover:bg-white/8"
                onClick={() => {
                  onSick("mild");
                  setSickMenuOpen(false);
                }}
              >
                Mild — light rest today
              </button>
              <button
                type="button"
                className="cursor-pointer rounded-lg px-2 py-1.5 text-left text-(--lab-ink-dim) hover:bg-white/8"
                onClick={() => {
                  onSick("full");
                  setSickMenuOpen(false);
                }}
              >
                Full — ease next 2 days too
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="flex cursor-pointer items-center gap-1 rounded-full border border-(--lab-line) px-2.5 py-1 text-xs text-(--lab-ink-dim) transition-colors hover:bg-white/8"
        >
          <Pencil className="h-3 w-3" aria-hidden /> Edit
        </button>
        {day.originalSessions && (
          <button
            type="button"
            onClick={onRevert}
            className="flex cursor-pointer items-center gap-1 rounded-full border border-(--lab-line) px-2.5 py-1 text-xs text-(--lab-ink-dim) transition-colors hover:bg-white/8"
          >
            <RotateCcw className="h-3 w-3" aria-hidden /> Revert
          </button>
        )}
      </div>
    </GlassCard>
  );
}
