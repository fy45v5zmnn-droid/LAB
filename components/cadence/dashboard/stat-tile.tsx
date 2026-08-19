import type { ReactNode } from "react";

export function StatTile({
  label,
  value,
  unit,
  delta,
  deltaGood,
  icon,
}: {
  label: string;
  value: string;
  unit?: string;
  delta?: string;
  deltaGood?: boolean;
  icon?: ReactNode;
}) {
  return (
    <div className="cad-glass rounded-2xl p-5">
      <div className="flex items-center justify-between text-(--cad-muted)">
        <span className="cad-mono text-[10.5px] uppercase tracking-wide">{label}</span>
        {icon}
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="cad-mono text-2xl font-semibold">{value}</span>
        {unit && <span className="text-xs text-(--cad-muted)">{unit}</span>}
      </div>
      {delta && (
        <div className={`cad-mono mt-1 text-xs ${deltaGood ? "text-(--cad-good)" : "text-(--cad-critical)"}`}>
          {delta}
        </div>
      )}
    </div>
  );
}
