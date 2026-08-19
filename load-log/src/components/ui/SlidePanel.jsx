import { useEffect, useRef } from "react";
import { Icon } from "./Icon";

/**
 * Slide-in panel: a right-hand drawer on desktop, a bottom sheet on mobile.
 * Traps focus, restores it on close, and closes on Escape or backdrop click.
 */
export function SlidePanel({ open, onClose, title, subtitle, children, footer }) {
  const panelRef = useRef(null);
  const restoreRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    restoreRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const focusables = panelRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    // move focus into the panel once it's mounted
    const t = setTimeout(() => {
      panelRef.current?.querySelector("input, select, textarea, button")?.focus();
    }, 60);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      clearTimeout(t);
      if (restoreRef.current instanceof HTMLElement) restoreRef.current.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="animate-fade fixed inset-0 z-100 flex items-end justify-center bg-ink/25 backdrop-blur-[3px] sm:items-stretch sm:justify-end"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-panel glass glass-solid scroll-thin flex max-h-[92dvh] w-full flex-col overflow-y-auto rounded-b-none sm:h-full sm:max-h-none sm:w-[440px] sm:rounded-r-none"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-ink/8 bg-white/85 px-5 py-4 backdrop-blur-md sm:px-6">
          <div>
            <h2 className="text-lg font-bold tracking-tight">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-ink-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-ink-muted transition-colors hover:bg-ink/6 hover:text-ink"
          >
            <Icon name="x" className="size-4" />
          </button>
        </div>

        <div className="flex-1 px-5 py-5 sm:px-6">{children}</div>

        {footer && (
          <div className="sticky bottom-0 border-t border-ink/8 bg-white/85 px-5 py-4 backdrop-blur-md safe-bottom sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
