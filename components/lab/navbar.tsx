"use client";

import { useEffect, useState } from "react";
import { Activity, CalendarDays, FlaskConical, Gauge, ListChecks } from "lucide-react";

const SECTIONS = [
  { id: "readiness", label: "Readiness", Icon: Gauge },
  { id: "load", label: "Charge", Icon: Activity },
  { id: "calendar", label: "Calendrier", Icon: CalendarDays },
  { id: "protocol", label: "Protocole", Icon: ListChecks },
];

export function Navbar({ raceIn, live }: { raceIn: number; live: string }) {
  const [active, setActive] = useState("readiness");

  // Highlight whichever section is currently under the header.
  useEffect(() => {
    const targets = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      // Band just under the sticky header, so "active" means "at the top".
      { rootMargin: "-88px 0px -60% 0px", threshold: 0 },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 -mx-4 mb-8 px-4 pt-4 sm:-mx-6 sm:px-6">
      {/* The bar floats with a gap above it, so page content would otherwise
          scroll through that strip and read straight over the nav. This
          fades the ground out behind the whole header band. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[calc(100%+14px)]"
        aria-hidden
        style={{
          background: "linear-gradient(to bottom, var(--lab-void) 55%, transparent)",
        }}
      />
      <nav
        className="lab-panel flex items-center gap-3 px-3 py-2.5"
        style={{ backgroundColor: "rgba(6,7,10,0.82)" }}
      >
        <div className="flex items-center gap-2.5 pr-2">
          <FlaskConical className="size-4 text-(--lab-signal)" strokeWidth={2} />
          <span className="text-[13px] font-semibold tracking-tight">Lab</span>
        </div>

        <div className="lab-scroll -mx-1 flex flex-1 gap-1 overflow-x-auto px-1">
          {SECTIONS.map(({ id, label, Icon }) => {
            const on = active === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={on ? "true" : undefined}
                className="lab-mono flex flex-shrink-0 items-center gap-2 rounded-full px-3 py-2 text-[10px] uppercase tracking-[0.12em] transition-colors"
                style={
                  on
                    ? { color: "var(--lab-text)", background: "var(--lab-signal-dim)", border: "1px solid var(--lab-signal-line)" }
                    : { color: "var(--lab-muted)", border: "1px solid transparent" }
                }
              >
                <Icon className="size-3.5" strokeWidth={on ? 2.2 : 1.8} />
                <span className="hidden sm:inline">{label}</span>
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-3 pl-1">
          <span className="hidden items-center gap-1.5 md:flex">
            <span className="lab-live size-1.5 rounded-full bg-(--lab-signal)" />
            <span className="lab-mono text-[9.5px] uppercase tracking-[0.14em] text-(--lab-muted)">{live}</span>
          </span>
          <span className="lab-num text-[15px] font-semibold text-(--lab-signal)">J−{raceIn}</span>
        </div>
      </nav>
    </header>
  );
}
