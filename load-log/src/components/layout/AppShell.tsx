import type { ReactNode } from "react";

export type PageId = "home" | "plan" | "trends" | "activity";

const TABS: { id: PageId; label: string; icon: ReactNode }[] = [
  { id: "home", label: "Aujourd'hui", icon: <RingIcon /> },
  { id: "plan", label: "Plan", icon: <GridIcon /> },
  { id: "trends", label: "Tendances", icon: <TrendIcon /> },
  { id: "activity", label: "Activités", icon: <BoltIcon /> },
];

export function AppShell({
  page,
  onNavigate,
  onLogDay,
  children,
}: {
  page: PageId;
  onNavigate: (id: PageId) => void;
  onLogDay: () => void;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 pb-28 pt-5 sm:px-6 sm:pb-10">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="grad-bg size-7 rounded-[9px] shadow-sm" />
          <span className="text-[15px] font-semibold tracking-tight text-ink">Load Log</span>
        </div>

        {/* Desktop nav */}
        <nav className="glass hidden items-center gap-1 p-1 sm:flex" style={{ borderRadius: 999 }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => onNavigate(t.id)}
              aria-current={page === t.id ? "page" : undefined}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                page === t.id ? "grad-bg text-white shadow-sm" : "text-ink-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <button onClick={onLogDay} className="btn-grad grad-bg px-4 py-2 text-[13px]">
          Saisir
        </button>
      </header>

      <main className="flex-1">{children}</main>

      {/* Mobile nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[calc(12px+env(safe-area-inset-bottom))] sm:hidden">
        <div className="glass flex w-full max-w-md gap-1 p-1.5" style={{ borderRadius: 999 }}>
          {TABS.map((t) => {
            const active = page === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onNavigate(t.id)}
                aria-current={active ? "page" : undefined}
                className={`flex flex-1 flex-col items-center gap-1 rounded-full py-2 text-[9px] font-semibold uppercase tracking-wider transition-colors duration-200 ${
                  active ? "text-ink" : "text-ink-muted"
                }`}
              >
                <span className={active ? "grad-text" : ""}>{t.icon}</span>
                {t.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

/* Inline icons — no icon dependency for four glyphs. */

function RingIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="8" opacity="0.35" />
      <path d="M12 4a8 8 0 0 1 8 8" strokeLinecap="round" />
    </svg>
  );
}
function GridIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="17" rx="3" />
      <path d="M3 9h18M8 3v3M16 3v3" strokeLinecap="round" />
    </svg>
  );
}
function TrendIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 15l5-5 4 4 7-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function BoltIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
