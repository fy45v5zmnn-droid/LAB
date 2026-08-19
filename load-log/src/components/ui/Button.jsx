import { cn } from "../../lib/cn";

const VARIANTS = {
  primary: "btn-primary",
  quiet: "btn-quiet",
  ghost: "btn-ghost",
};

export function Button({ variant = "quiet", size = "md", className, children, ...rest }) {
  return (
    <button
      className={cn(
        "btn",
        VARIANTS[variant] || VARIANTS.quiet,
        size === "sm" && "min-h-9 px-3.5 py-1.5 text-[13px]",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
