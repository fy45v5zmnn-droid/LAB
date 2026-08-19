"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/lab/ui/button";
import { Field, Input, Select, Textarea } from "@/components/lab/ui/field";
import type { DayStatus, PlanDay, PlanSession, SessionType } from "@/lib/lab/types";
import { newId } from "@/lib/lab/store";
import { STATUS_META } from "@/components/lab/plan/plan-shared";

const SESSION_TYPES: { value: SessionType; label: string }[] = [
  { value: "run", label: "Run" },
  { value: "bike", label: "Bike" },
  { value: "gym", label: "Strength" },
  { value: "rest", label: "Rest" },
  { value: "race", label: "Race" },
];

interface DayEditorProps {
  day: PlanDay;
  onClose: () => void;
  onSave: (status: DayStatus, sessions: PlanSession[]) => void;
}

export function DayEditor({ day, onClose, onSave }: DayEditorProps) {
  const [status, setStatus] = useState<DayStatus>(day.status);
  const [sessions, setSessions] = useState<PlanSession[]>(day.sessions.map((s) => ({ ...s })));
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  function updateSession(id: string, patch: Partial<PlanSession>) {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }
  function removeSession(id: string) {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }
  function addSession() {
    setSessions((prev) => [...prev, { id: newId("ses"), type: "run", title: "New session" }]);
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Edit ${day.date}`}
        className="lab-glass max-h-[85vh] w-full max-w-lg overflow-y-auto p-5"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="lab-display text-base font-semibold text-(--lab-ink)">Edit {day.date}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer rounded-full p-1.5 text-(--lab-muted) hover:bg-white/8 hover:text-(--lab-ink)"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <Field label="Day status" htmlFor="day-status">
          <Select id="day-status" value={status} onChange={(e) => setStatus(e.target.value as DayStatus)}>
            {Object.entries(STATUS_META).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
              </option>
            ))}
          </Select>
        </Field>

        <div className="mt-4 flex flex-col gap-3">
          {sessions.map((s) => (
            <div key={s.id} className="rounded-xl border border-(--lab-line) bg-white/4 p-3">
              <div className="flex items-start gap-2">
                <div className="grid flex-1 grid-cols-2 gap-2">
                  <Select value={s.type} onChange={(e) => updateSession(s.id, { type: e.target.value as SessionType })}>
                    {SESSION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </Select>
                  <Input value={s.title} onChange={(e) => updateSession(s.id, { title: e.target.value })} placeholder="Title" />
                </div>
                <button
                  type="button"
                  onClick={() => removeSession(s.id)}
                  aria-label="Remove session"
                  className="mt-1 shrink-0 cursor-pointer rounded-lg p-1.5 text-(--lab-faint) hover:bg-(--lab-critical)/15 hover:text-(--lab-critical)"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>
              <Textarea
                className="mt-2"
                rows={2}
                value={s.detail ?? ""}
                onChange={(e) => updateSession(s.id, { detail: e.target.value })}
                placeholder="Detail — pace, reps, notes…"
              />
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  min={0}
                  value={s.durationMin ?? ""}
                  onChange={(e) => updateSession(s.id, { durationMin: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="Duration (min)"
                />
                <Input
                  type="number"
                  min={0}
                  step={0.1}
                  value={s.distanceKm ?? ""}
                  onChange={(e) => updateSession(s.id, { distanceKm: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="Distance (km)"
                />
              </div>
            </div>
          ))}
          <Button type="button" variant="ghost" onClick={addSession} className="justify-center">
            <Plus className="h-4 w-4" aria-hidden /> Add session
          </Button>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onSave(status, sessions);
              onClose();
            }}
          >
            Save changes
          </Button>
        </div>
      </div>
    </div>
  );
}
