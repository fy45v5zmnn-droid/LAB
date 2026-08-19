import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
}

const VARIANTS: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-(--lab-violet) text-white hover:brightness-110 shadow-[0_8px_24px_-8px_rgba(139,123,247,0.6)]",
  secondary: "bg-white/10 text-(--lab-ink) hover:bg-white/15 border border-(--lab-line)",
  ghost: "bg-transparent text-(--lab-ink-dim) hover:bg-white/8 hover:text-(--lab-ink)",
  danger: "bg-(--lab-critical)/15 text-(--lab-critical) hover:bg-(--lab-critical)/25",
};

export function Button({ variant = "secondary", size = "md", className, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--lab-teal) disabled:cursor-not-allowed disabled:opacity-40",
        size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm",
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
