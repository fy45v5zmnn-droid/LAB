"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

/* ============================================================
   Lab log — everything the athlete records by hand.

   Namespaced and defensively read: a private window or blocked
   storage must degrade, not throw.
   ============================================================ */

const NS = "lab:v1:";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(NS + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(NS + key, JSON.stringify(value));
  } catch {
    /* quota or blocked storage — in-memory state still stands */
  }
}

export interface DayLog {
  date: string;
  /** Morning readiness inputs. */
  hrv?: number;
  rhr?: number;
  sleep?: number;
  weight?: number;
  /** Session RPE, 1-10. */
  rpe?: number;
  /** Planned session actually completed. */
  done?: boolean;
  /** Protocol checklist items ticked, by id. */
  protocol?: string[];
  notes?: string;
}

export type LogMap = Record<string, DayLog>;

export function useLabLog() {
  const [log, setLog] = useState<LogMap>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Storage is an external system; it cannot be read during render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLog(read<LogMap>("log", {}));
    setHydrated(true);
  }, []);

  const patch = useCallback((date: string, changes: Partial<DayLog>) => {
    setLog((prev) => {
      const next = { ...prev, [date]: { ...prev[date], ...changes, date } };
      write("log", next);
      return next;
    });
  }, []);

  const toggleProtocol = useCallback((date: string, id: string) => {
    setLog((prev) => {
      const day = prev[date] ?? { date };
      const set = new Set(day.protocol ?? []);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      const next = { ...prev, [date]: { ...day, date, protocol: [...set] } };
      write("log", next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    try {
      window.localStorage.removeItem(NS + "log");
    } catch {
      /* ignore */
    }
    setLog({});
  }, []);

  const sorted = useMemo(
    () => Object.values(log).sort((a, b) => a.date.localeCompare(b.date)),
    [log],
  );

  return { log, sorted, hydrated, patch, toggleProtocol, clear };
}

export type LabLog = ReturnType<typeof useLabLog>;

/* --- daily protocol ------------------------------------------------------- */

export interface ProtocolItem {
  id: string;
  label: string;
  detail: string;
  group: "matin" | "séance" | "soir";
}

/** Fixed daily protocol — the habits that actually move the needle. */
export const PROTOCOL: ProtocolItem[] = [
  { id: "hrv", label: "HRV au réveil", detail: "Même position, avant de se lever", group: "matin" },
  { id: "weigh", label: "Pesée à jeun", detail: "Après les toilettes, avant de boire", group: "matin" },
  { id: "carbs", label: "Glucides pré-séance", detail: "60-90 g, 2 h avant le travail de qualité", group: "séance" },
  { id: "fuel", label: "Ravito pendant", detail: "65 g/h en qualité, 90 g/h sur la longue", group: "séance" },
  { id: "recovery", label: "Fenêtre post-séance", detail: "80 g glucides + 35 g protéines sous 45 min", group: "séance" },
  { id: "mobility", label: "Mobilité 10 min", detail: "Hanches, chevilles, chaîne postérieure", group: "soir" },
  { id: "sleep", label: "Écrans coupés", detail: "45 min avant extinction, cible 7,5 h", group: "soir" },
];
