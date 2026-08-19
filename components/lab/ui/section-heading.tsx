import type { ReactNode } from "react";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function SectionHeading({ title, subtitle, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="lab-display text-lg font-semibold text-(--lab-ink) sm:text-xl">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-(--lab-muted)">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
