import { cn } from "../../lib/cn";

/**
 * The single card treatment used across the app.
 * `lift` opts a card into the hover cue — use it on cards that are
 * interactive or worth drawing the eye to, not on every surface.
 */
export function GlassCard({
  as: Tag = "div",
  children,
  className,
  lift = false,
  small = false,
  rule = false,
  ...rest
}) {
  return (
    <Tag
      className={cn(
        "glass relative overflow-hidden p-5 sm:p-6",
        small && "glass-sm p-4",
        lift && "glass-lift",
        className,
      )}
      {...rest}
    >
      {rule && <span aria-hidden className="gradient-rule absolute inset-x-0 top-0 h-px opacity-80" />}
      {children}
    </Tag>
  );
}
