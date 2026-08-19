import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-(--lab-line) px-6 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-(--lab-panel-2) text-(--lab-muted)">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div>
        <p className="lab-display text-sm font-semibold text-(--lab-ink)">{title}</p>
        <p className="mx-auto mt-1 max-w-xs text-sm text-(--lab-muted)">{message}</p>
      </div>
      {action}
    </div>
  );
}
