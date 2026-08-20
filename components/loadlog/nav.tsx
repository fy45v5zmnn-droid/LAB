"use client";

import { Activity, CalendarDays, Flag, Settings2, TrendingUp, type LucideIcon } from "lucide-react";

export type PageId = "home" | "plan" | "charge" | "race" | "data";

const TABS: { id: PageId; Icon: LucideIcon; label: string }[] = [
  { id: "home", Icon: Activity, label: "Aujourd'hui" },
  { id: "plan", Icon: CalendarDays, label: "Plan" },
  { id: "charge", Icon: TrendingUp, label: "Charge" },
  { id: "race", Icon: Flag, label: "Course" },
  { id: "data", Icon: Settings2, label: "Données" },
];

export function Nav({
  current,
  onChange,
  planFlag,
}: {
  current: PageId;
  onChange: (id: PageId) => void;
  planFlag: "none" | "moderate" | "high";
}) {
  const index = TABS.findIndex((t) => t.id === current);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-[60] flex justify-center px-4 pb-[calc(14px+env(safe-area-inset-bottom))] pt-3">
      <div className="ll-glass relative flex w-full max-w-[500px] gap-0.5 rounded-full p-1.5">
        <div
          className="ll-motion-safe absolute inset-y-1.5 left-1.5 rounded-full"
          style={{
            width: "calc((100% - 12px) / 5)",
            transform: `translateX(${index * 100}%)`,
            background: "var(--ll-signal-soft)",
            border: "1px solid var(--ll-signal-line)",
            transition: "transform .45s cubic-bezier(.22,.9,.32,1)",
          }}
        />
        {TABS.map(({ id, Icon, label }) => {
          const active = current === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              aria-current={active ? "page" : undefined}
              className={`ll-mono relative z-10 flex flex-1 flex-col items-center gap-1 rounded-full px-1 py-2.5 text-[8.5px] uppercase tracking-[0.1em] transition-colors ${
                active ? "text-(--ll-text)" : "text-(--ll-muted) hover:text-(--ll-text-dim)"
              }`}
            >
              <span className="relative">
                <Icon className="size-[17px]" strokeWidth={active ? 2.1 : 1.7} />
                {id === "plan" && planFlag !== "none" && (
                  <span
                    className="absolute -right-1 -top-0.5 h-1.5 w-1.5 rounded-full"
                    style={{ background: planFlag === "high" ? "var(--ll-bad)" : "var(--ll-warn)" }}
                  />
                )}
              </span>
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
