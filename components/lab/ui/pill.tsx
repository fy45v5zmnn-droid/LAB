import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PillProps {
  children: ReactNode;
  accent?: string;
  variant?: "solid" | "outline";
  className?: string;
}

export function Pill({ children, accent = "var(--lab-muted)", variant = "solid", className }: PillProps) {
  const style = { "--pill-accent": accent } as CSSProperties & Record<string, string>;
  return (
    <span
      style={style}
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        variant === "solid" ? "bg-(--pill-accent)/15 text-(--pill-accent)" : "border border-(--pill-accent)/40 text-(--pill-accent)",
        className,
      )}
    >
      {children}
    </span>
  );
}
