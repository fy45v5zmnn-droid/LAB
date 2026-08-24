import type { ReactNode } from "react";

export interface TooltipRow {
  label: string;
  value: ReactNode;
  color?: string;
}

/** Shared tooltip shell, so every chart in the app reads identically. */
export function TooltipCard({ title, rows }: { title: string; rows: TooltipRow[] }) {
  return (
    <div
      className="pointer-events-none rounded-xl border border-white/70 bg-white/85 px-3 py-2 shadow-lg backdrop-blur-md"
      style={{ boxShadow: "0 10px 30px -12px rgba(16,19,31,0.3)" }}
    >
      <div className="text-[11px] font-semibold text-ink">{title}</div>
      <div className="mt-1.5 flex flex-col gap-1">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-2 text-[11px]">
            {r.color && <span className="size-2 flex-shrink-0 rounded-full" style={{ background: r.color }} />}
            <span className="text-ink-muted">{r.label}</span>
            <span className="ml-auto font-semibold text-ink">{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
