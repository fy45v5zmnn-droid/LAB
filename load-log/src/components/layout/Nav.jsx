import { Icon } from "../ui/Icon";
import { Button } from "../ui/Button";
import { cn } from "../../lib/cn";

export const VIEWS = [
  { id: "home", label: "Dashboard", icon: "home" },
  { id: "plan", label: "Plan", icon: "calendar" },
  { id: "trends", label: "Trends", icon: "trend" },
];

export function Nav({ view, onChange, onLog }) {
  return (
    <>
      {/* top bar — brand, desktop tabs, primary action */}
      <header className="sticky top-0 z-50 border-b border-white/60 bg-white/55 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
          <div className="flex shrink-0 items-center gap-2.5">
            <span className="gradient-bg grid size-9 place-items-center rounded-xl shadow-[0_6px_16px_-6px_rgba(139,92,246,0.7)]">
              <Icon name="pulse" className="size-4.5 text-white" strokeWidth={2.4} />
            </span>
            <span className="text-[17px] font-extrabold tracking-tight">Load Log</span>
          </div>

          <nav className="hidden flex-1 items-center gap-1 sm:flex" aria-label="Primary">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onChange(v.id)}
                aria-current={view === v.id ? "page" : undefined}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition-all duration-200",
                  view === v.id
                    ? "bg-white text-ink shadow-[0_2px_10px_-4px_rgba(20,22,31,0.2)]"
                    : "text-ink-muted hover:bg-white/70 hover:text-ink",
                )}
              >
                <Icon name={v.icon} className="size-4" />
                {v.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto sm:ml-0">
            <Button variant="primary" size="sm" onClick={onLog}>
              <Icon name="plus" className="size-4" />
              <span className="hidden xs:inline sm:inline">Log day</span>
            </Button>
          </div>
        </div>
      </header>

      {/* bottom bar on phones — thumb-reachable */}
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/60 bg-white/85 backdrop-blur-xl safe-bottom sm:hidden"
      >
        <div className="flex items-stretch">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onChange(v.id)}
              aria-current={view === v.id ? "page" : undefined}
              className={cn(
                "flex flex-1 cursor-pointer flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition-colors",
                view === v.id ? "text-ink" : "text-ink-faint",
              )}
            >
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-xl transition-all duration-200",
                  view === v.id && "gradient-bg text-white shadow-[0_4px_12px_-4px_rgba(139,92,246,0.8)]",
                )}
              >
                <Icon name={v.icon} className="size-4.5" />
              </span>
              {v.label}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}
