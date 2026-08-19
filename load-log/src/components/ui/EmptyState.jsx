import { Icon } from "./Icon";

export function EmptyState({ icon = "info", title, message, action }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-ink/12 bg-white/40 px-6 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-ink/5 text-ink-muted">
        <Icon name={icon} className="size-5" />
      </span>
      <div>
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="mx-auto mt-1 max-w-[34ch] text-sm text-ink-muted">{message}</p>
      </div>
      {action}
    </div>
  );
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="glass flex flex-col gap-3 p-5">
      <div className="skeleton h-3 w-24" />
      <div className="skeleton h-8 w-32" />
      {Array.from({ length: Math.max(0, lines - 2) }).map((_, i) => (
        <div key={i} className="skeleton h-3 w-full" />
      ))}
    </div>
  );
}
