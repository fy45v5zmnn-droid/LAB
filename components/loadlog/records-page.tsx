"use client";

import { GlowCard } from "@/components/ui/spotlight-card";
import { EditableValue } from "./editable-value";

const records = [
  { medal: "🥇", name: "Marathon (42,2km)", k: "marathon", val: "5:45:48", sub: "8:12/km" },
  { medal: "🥇", name: "50 km", k: "50k", val: "7:03:05", sub: "8:28/km" },
  { medal: "🥇", name: "100 km", k: "100k", val: "14:16:35", sub: "8:34/km" },
  { medal: "❤️", name: "FC max (5s)", k: "hrmax", val: "195 bpm", sub: "all-time" },
];

export function RecordsPage() {
  return (
    <section>
      <div className="mb-6">
        <div className="ll-mono mb-2 text-[10.5px] uppercase tracking-wide text-(--ll-signal)">Backyard Ultra · 8 août</div>
        <h2 className="ll-display text-[clamp(26px,5vw,38px)] uppercase leading-none tracking-tight">Records perso</h2>
        <p className="mt-2 max-w-[58ch] text-[13.5px] leading-relaxed text-(--ll-muted)">
          Clique sur un chrono pour le corriger dès qu&apos;un record tombe.
        </p>
      </div>
      <GlowCard customSize glowColor="red" className="w-full h-auto min-h-0 aspect-auto p-4">
        <div className="flex flex-col gap-2.5">
          {records.map((r) => (
            <div key={r.k} className="flex items-center gap-3 rounded-xl border border-(--ll-line) bg-(--ll-panel-2) px-3.5 py-2.5 transition hover:translate-x-1">
              <span className="text-[17px]">{r.medal}</span>
              <div className="flex-1 text-[12.5px] font-bold">{r.name}</div>
              <div className="text-right">
                <div className="ll-mono text-[13.5px] text-(--ll-run)">
                  <EditableValue storageKey={`rec.${r.k}.val`} defaultValue={r.val} />
                </div>
                <div className="ll-mono mt-0.5 text-[10px] text-(--ll-muted)">
                  {r.k === "hrmax" ? r.sub : <EditableValue storageKey={`rec.${r.k}.sub`} defaultValue={r.sub} />}
                </div>
              </div>
            </div>
          ))}
        </div>
      </GlowCard>
    </section>
  );
}
