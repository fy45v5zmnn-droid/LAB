"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, CalendarDays, FlaskConical, LayoutGrid, UtensilsCrossed } from "lucide-react";
import { isoDiffDays, todayISO, useLabState } from "@/lib/lab/store";
import { defaultPlanSettings } from "@/lib/lab/plan";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Overview", icon: LayoutGrid },
  { href: "/data", label: "Data", icon: Activity },
  { href: "/plan", label: "Plan", icon: CalendarDays },
  { href: "/nutrition", label: "Nutrition", icon: UtensilsCrossed },
];

export function LabNav() {
  const pathname = usePathname();
  const [settings] = useLabState("plan-settings", defaultPlanSettings());
  const daysToRace = isoDiffDays(todayISO(), settings.raceDateISO);

  return (
    <header className="sticky top-0 z-40 border-b border-(--lab-line) bg-(--lab-void)/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-(--lab-ink)">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-(--lab-violet)/20 text-(--lab-violet)">
            <FlaskConical className="h-4.5 w-4.5" aria-hidden />
          </span>
          <span className="lab-display text-base font-semibold tracking-tight">The Lab</span>
        </Link>

        <nav className="lab-scrollbar ml-2 flex flex-1 items-center gap-1 overflow-x-auto" aria-label="Primary">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                  active ? "bg-white/10 text-(--lab-ink)" : "text-(--lab-muted) hover:bg-white/5 hover:text-(--lab-ink-dim)",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>

        {daysToRace >= 0 && (
          <Link
            href="/plan"
            className="hidden shrink-0 items-center gap-1.5 rounded-full border border-(--lab-race)/30 bg-(--lab-race)/10 px-3 py-1.5 text-xs font-medium text-(--lab-race) sm:inline-flex"
          >
            {daysToRace === 0 ? "Race day!" : `T-${daysToRace}d to ${settings.raceName}`}
          </Link>
        )}
      </div>
    </header>
  );
}
