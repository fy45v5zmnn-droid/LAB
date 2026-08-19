import Link from "next/link";
import { Activity, Gauge, HeartPulse, ListTree, Trophy } from "lucide-react";

const items = [
  { href: "#overview", icon: Gauge, label: "Overview" },
  { href: "#recovery", icon: HeartPulse, label: "Recovery" },
  { href: "#effort", icon: Trophy, label: "Max effort" },
  { href: "#log", icon: ListTree, label: "Training log" },
];

export function DashboardSidebar() {
  return (
    <aside className="hidden w-56 flex-shrink-0 border-r border-(--cad-line) px-4 py-6 md:block">
      <Link href="/cadence" className="flex items-center gap-2 px-2 font-semibold tracking-tight">
        <Activity className="size-5 text-(--cad-accent)" strokeWidth={2} />
        Cadence
      </Link>
      <nav className="mt-8 flex flex-col gap-1">
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-(--cad-muted) transition hover:bg-(--cad-panel-2) hover:text-(--cad-text)"
          >
            <item.icon className="size-4" strokeWidth={1.75} />
            {item.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
