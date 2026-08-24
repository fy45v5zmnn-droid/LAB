import { useEffect, useRef, type ReactNode } from "react";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Glassy slide-in panel. Anchors to the bottom on phones and to the
 * right on wider screens, which is where a thumb and a cursor
 * respectively expect it.
 */
export function Sheet({ open, onClose, title, subtitle, children, footer }: SheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);

    // Lock the page behind the sheet.
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus in so the panel is immediately keyboard-operable.
    panelRef.current?.querySelector<HTMLElement>("input, button, textarea")?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:justify-end sm:p-4">
      <button
        aria-label="Fermer"
        onClick={onClose}
        className="animate-fade absolute inset-0 cursor-default bg-ink/25 backdrop-blur-[2px]"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-sheet glass relative flex max-h-[88dvh] w-full flex-col sm:max-h-full sm:w-[400px]"
        style={{ borderRadius: "var(--radius-glass-lg)" }}
      >
        <header className="flex items-start justify-between gap-4 border-b border-white/60 p-5">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-ink">{title}</h2>
            {subtitle && <p className="mt-1 text-xs text-ink-muted">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="btn-ghost flex size-8 flex-shrink-0 items-center justify-center text-lg leading-none"
          >
            ×
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5">{children}</div>

        {footer && <footer className="border-t border-white/60 p-5">{footer}</footer>}
      </div>
    </div>
  );
}
