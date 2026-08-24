import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  /** Adds the hover lift. Only for cards that are genuinely interactive. */
  interactive?: boolean;
  /** Staggered entry delay in ms. */
  delay?: number;
  as?: "div" | "section" | "article" | "li";
}

export function GlassCard({
  children,
  className = "",
  interactive = false,
  delay = 0,
  as: Tag = "div",
}: GlassCardProps) {
  return (
    <Tag
      className={`glass animate-rise ${interactive ? "glass-lift group" : ""} ${className}`}
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}

export function SectionTitle({ title, note }: { title: string; note?: ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-[15px] font-semibold tracking-tight text-ink">{title}</h2>
      {note ? <span className="text-xs text-ink-muted">{note}</span> : null}
    </div>
  );
}
