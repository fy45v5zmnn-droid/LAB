"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import type { AdaptedSession } from "@/lib/loadlog/engine";
import { Chip, SessionGlyph, sessionColor } from "./ui";

/** Meta line: "18 km · 3:12-3:15 · 150 TSS", skipping whatever is absent. */
function metaOf(s: AdaptedSession): string {
  const bits: string[] = [];
  if (s.km) bits.push(`${s.km} km`);
  if (s.pace) bits.push(s.pace);
  if (s.tss) bits.push(`${s.tss} TSS`);
  return bits.join("  ·  ");
}

export function SessionRow({ s, compact = false }: { s: AdaptedSession; compact?: boolean }) {
  const [whyOpen, setWhyOpen] = useState(false);
  const color = sessionColor(s);
  const meta = metaOf(s);

  return (
    <div className={compact ? "flex gap-3" : "flex gap-3.5"}>
      <span
        className="mt-0.5 flex size-8 flex-shrink-0 items-center justify-center rounded-full"
        style={{ background: `${color}1f`, border: `1px solid ${color}44`, color }}
      >
        <SessionGlyph s={s} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <span className="ll-mono text-[9.5px] uppercase tracking-[0.14em] text-(--ll-faint)">{s.slot}</span>
          {s.isRace && <Chip tone="var(--ll-signal)">Course</Chip>}
          {s.isTest && <Chip tone="#c98500">Séance-test</Chip>}
          {s.isDressRehearsal && <Chip tone="#c98500">Répétition générale</Chip>}
          {s.isKey && !s.isRace && !s.isTest && !s.isDressRehearsal && <Chip tone={color}>Clé</Chip>}
          {s.adapted && (
            <>
              <Chip tone="var(--ll-warn)">Ajusté</Chip>
              <button
                onClick={() => setWhyOpen((o) => !o)}
                className="text-(--ll-faint) transition-colors hover:text-(--ll-signal)"
                aria-label="Pourquoi cette séance a été ajustée"
              >
                <Info className="size-3.5" strokeWidth={1.9} />
              </button>
            </>
          )}
        </div>

        <div className="mt-1 text-[13.5px] font-medium leading-snug text-(--ll-text)">{s.title}</div>
        {meta && <div className="ll-mono mt-1 text-[11px] text-(--ll-muted)">{meta}</div>}

        {s.adapted && whyOpen && (
          <div className="ll-inset mt-2 rounded-[var(--ll-r-sm)] p-2.5 text-[11.5px] leading-relaxed text-(--ll-text-dim)">
            {s.reason}
          </div>
        )}
      </div>
    </div>
  );
}
