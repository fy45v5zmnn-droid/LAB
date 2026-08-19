"use client";

import { useState } from "react";
import { sessions, sportMeta, type Sport } from "@/lib/cadence/data";

type Filter = Sport | "all";

const filters: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "running", label: "Running" },
  { key: "cycling", label: "Cycling" },
  { key: "strength", label: "Strength" },
];

export function SessionLog() {
  const [filter, setFilter] = useState<Filter>("all");
  const rows = filter === "all" ? sessions : sessions.filter((s) => s.sport === filter);

  return (
    <div>
      <div className="mb-4 flex gap-1.5">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full px-3.5 py-1.5 text-sm transition ${
              filter === f.key
                ? "bg-(--cad-accent) text-(--cad-ink) font-medium"
                : "border border-(--cad-line) text-(--cad-muted) hover:text-(--cad-text)"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="cad-glass overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-(--cad-line) text-left text-(--cad-muted)">
                <th className="cad-mono px-5 py-3 text-[10.5px] font-medium uppercase tracking-wide">Date</th>
                <th className="cad-mono px-5 py-3 text-[10.5px] font-medium uppercase tracking-wide">Session</th>
                <th className="cad-mono px-5 py-3 text-right text-[10.5px] font-medium uppercase tracking-wide">Duration</th>
                <th className="cad-mono px-5 py-3 text-right text-[10.5px] font-medium uppercase tracking-wide">Distance</th>
                <th className="cad-mono px-5 py-3 text-right text-[10.5px] font-medium uppercase tracking-wide">Avg HR</th>
                <th className="cad-mono px-5 py-3 text-right text-[10.5px] font-medium uppercase tracking-wide">Max HR</th>
                <th className="cad-mono px-5 py-3 text-right text-[10.5px] font-medium uppercase tracking-wide">Cal</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s, i) => {
                const meta = sportMeta[s.sport];
                return (
                  <tr key={i} className="border-b border-(--cad-line) last:border-0 hover:bg-(--cad-panel-2)">
                    <td className="cad-mono cad-tabular whitespace-nowrap px-5 py-3.5 text-(--cad-muted)">{s.date}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="size-2 flex-shrink-0 rounded-full" style={{ background: meta.color }} />
                        <div>
                          <div className="font-medium text-(--cad-text)">{s.title}</div>
                          {s.detail && <div className="mt-0.5 text-xs text-(--cad-faint)">{s.detail}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="cad-mono cad-tabular whitespace-nowrap px-5 py-3.5 text-right">{s.durationMin}m</td>
                    <td className="cad-mono cad-tabular whitespace-nowrap px-5 py-3.5 text-right text-(--cad-muted)">
                      {s.distanceKm ? `${s.distanceKm}km` : "—"}
                    </td>
                    <td className="cad-mono cad-tabular whitespace-nowrap px-5 py-3.5 text-right text-(--cad-muted)">{s.avgHr}</td>
                    <td className="cad-mono cad-tabular whitespace-nowrap px-5 py-3.5 text-right text-(--cad-muted)">{s.maxHr}</td>
                    <td className="cad-mono cad-tabular whitespace-nowrap px-5 py-3.5 text-right text-(--cad-muted)">{s.calories}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
