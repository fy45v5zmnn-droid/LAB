"use client";

export type PageId = "home" | "plan" | "charge" | "records" | "data";

const TABS: { id: PageId; icon: string; label: string }[] = [
  { id: "home", icon: "🏠", label: "Aujourd'hui" },
  { id: "plan", icon: "📅", label: "Plan" },
  { id: "charge", icon: "📊", label: "Charge" },
  { id: "records", icon: "🏆", label: "Records" },
  { id: "data", icon: "📸", label: "Données" },
];

export function Nav({ current, onChange, planFlag }: { current: PageId; onChange: (id: PageId) => void; planFlag: "none" | "moderate" | "high" }) {
  const index = TABS.findIndex((t) => t.id === current);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-[60] flex justify-center px-4 pb-[calc(14px+env(safe-area-inset-bottom))] pt-3.5">
      <div className="relative flex w-full max-w-[540px] gap-0.5 rounded-[20px] border border-(--ll-line) bg-[rgba(15,19,27,0.88)] p-1.5 shadow-[0_20px_50px_-25px_#000000cc] backdrop-blur-xl">
        <div
          className="ll-motion-safe absolute inset-y-1.5 left-1.5 rounded-[14px] border border-(--ll-signal) bg-linear-to-br from-(--ll-signal-dim) to-[#16344399] shadow-[0_0_22px_var(--ll-signal-glow)]"
          style={{
            width: `calc((100% - 12px) / 5)`,
            transform: `translateX(${index * 100}%)`,
            transition: "transform .45s cubic-bezier(.22,.9,.32,1)",
            animation: "ll-nav-breathe 3.2s ease-in-out infinite",
          }}
        />
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`ll-mono relative z-10 flex flex-1 flex-col items-center gap-0.5 rounded-[14px] px-1 py-2.5 pb-2 text-[9px] uppercase tracking-wide transition-colors ${
              current === t.id ? "text-(--ll-text)" : "text-(--ll-muted)"
            }`}
          >
            <span className="relative text-lg leading-none">
              {t.icon}
              {t.id === "plan" && planFlag !== "none" && (
                <span
                  className="absolute -right-1 -top-0.5 h-1.5 w-1.5 rounded-full"
                  style={{
                    background: planFlag === "high" ? "var(--ll-race)" : "var(--ll-gym)",
                    boxShadow: `0 0 6px ${planFlag === "high" ? "var(--ll-race)" : "var(--ll-gym)"}`,
                  }}
                />
              )}
            </span>
            {t.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
