"use client";

import type { ReactNode } from "react";
import { Bike, Dumbbell, Flag, Footprints, Moon, PersonStanding } from "lucide-react";
import type { PlanSession, Sport } from "@/lib/loadlog/plan";
import { sportColor } from "@/lib/loadlog/plan";

/* ============================================================
   Glass primitives — the whole UI is built from these three so
   the surface treatment stays identical everywhere.
   ============================================================ */

export function Glass({
  children,
  className = "",
  radius = "lg",
}: {
  children: ReactNode;
  className?: string;
  radius?: "md" | "lg";
}) {
  return (
    <div
      className={`ll-glass ${className}`}
      style={{ borderRadius: radius === "lg" ? "var(--ll-r-lg)" : "var(--ll-r-md)" }}
    >
      {children}
    </div>
  );
}

export function SectionHead({ title, note }: { title: string; note?: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h3 className="text-[13px] font-semibold tracking-tight text-(--ll-text)">{title}</h3>
      {note && <span className="ll-mono text-[10.5px] text-(--ll-faint)">{note}</span>}
    </div>
  );
}

export function PageHead({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <header className="mb-7">
      <div className="ll-mono text-[10.5px] uppercase tracking-[0.2em] text-(--ll-signal)">{eyebrow}</div>
      <h2 className="ll-display mt-2.5 text-[clamp(28px,5.2vw,40px)] font-semibold leading-[1.05]">{title}</h2>
      <p className="mt-3 max-w-[56ch] text-[13.5px] leading-relaxed text-(--ll-muted)">{lead}</p>
    </header>
  );
}

/** A hairline pill. `tone` is a raw colour; it tints border, text and fill. */
export function Chip({ children, tone, className = "" }: { children: ReactNode; tone?: string; className?: string }) {
  if (!tone) {
    return (
      <span
        className={`ll-mono inline-flex items-center gap-1.5 rounded-full border border-(--ll-line) px-2.5 py-1 text-[10px] uppercase tracking-wide text-(--ll-muted) ${className}`}
      >
        {children}
      </span>
    );
  }
  return (
    <span
      className={`ll-mono inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wide ${className}`}
      style={{ color: tone, borderWidth: 1, borderStyle: "solid", borderColor: `${tone}55`, background: `${tone}14` }}
    >
      {children}
    </span>
  );
}

/** Big number + caption, the repeating unit of every summary row. */
export function Stat({
  value,
  unit,
  label,
  tone,
}: {
  value: ReactNode;
  unit?: string;
  label: string;
  tone?: string;
}) {
  return (
    <div>
      <div className="ll-num flex items-baseline gap-1 text-[26px] font-semibold leading-none" style={tone ? { color: tone } : undefined}>
        {value}
        {unit && <span className="ll-mono text-[11px] font-normal text-(--ll-muted)">{unit}</span>}
      </div>
      <div className="ll-mono mt-2 text-[9.5px] uppercase tracking-[0.14em] text-(--ll-muted)">{label}</div>
    </div>
  );
}

/* ============================================================
   Sport identity
   ============================================================ */

/**
 * Icon for a session — race day gets the flag regardless of sport.
 *
 * Written as a switch over literal JSX rather than a lookup table so every
 * icon is a direct, static component reference.
 */
export function SessionGlyph({
  s,
  className = "size-[15px]",
}: {
  s: Pick<PlanSession, "sport" | "isRace" | "type">;
  className?: string;
}) {
  const props = { className, strokeWidth: 1.9 };
  if (s.isRace || s.type === "race") return <Flag {...props} />;
  switch (s.sport) {
    case "run":
      return <Footprints {...props} />;
    case "bike":
      return <Bike {...props} />;
    case "strength":
      return <Dumbbell {...props} />;
    case "mobility":
      return <PersonStanding {...props} />;
    default:
      return <Moon {...props} />;
  }
}

/** Race day is the accent; everything else takes its sport colour. */
export function sessionColor(s: Pick<PlanSession, "sport" | "isRace" | "type">): string {
  if (s.isRace || s.type === "race") return "var(--ll-signal)";
  return sportColor[s.sport];
}

export function SportDot({ sport }: { sport: Sport }) {
  return <span className="h-2 w-2 rounded-full" style={{ background: sportColor[sport] }} />;
}
