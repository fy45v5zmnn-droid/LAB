import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  accent?: string; // e.g. "var(--lab-run)" — tints the top hairline + optional glow
  glow?: boolean;
  tight?: boolean;
  as?: "div" | "section" | "article";
}

export function GlassCard({ children, className, accent, glow, tight, as: Tag = "div" }: GlassCardProps) {
  const style: CSSProperties & Record<string, string> = accent ? { "--card-accent": accent } : {};
  return (
    <Tag
      className={cn(
        "lab-glass relative overflow-hidden p-5",
        tight && "lab-glass-tight p-4",
        className,
      )}
      style={style}
    >
      {accent && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-(--card-accent) opacity-70"
        />
      )}
      {glow && accent && (
        <span
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-(--card-accent) opacity-20 blur-3xl"
        />
      )}
      {children}
    </Tag>
  );
}
