"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Info } from "lucide-react";
import type { MetricInfo } from "@/lib/lab/metrics";
import { cn } from "@/lib/utils";

interface InfoTooltipProps {
  info: MetricInfo;
  className?: string;
}

/** Explains a metric on demand. Click/tap-triggered (not hover-only) so it works on touch and keyboard. */
export function InfoTooltip({ info, className }: InfoTooltipProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative inline-flex", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`What is ${info.label}?`}
        className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-(--lab-muted) transition-colors hover:text-(--lab-ink) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--lab-teal)"
      >
        <Info className="h-3.5 w-3.5" aria-hidden />
      </button>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={`${info.label} explained`}
          className="lab-glass lab-glass-tight absolute left-1/2 top-6 z-50 w-72 -translate-x-1/2 p-4 text-left shadow-2xl sm:w-80"
          data-anim="fade"
          style={{ animation: "lab-fade-in .15s ease both" }}
        >
          <p className="lab-display text-sm font-semibold text-(--lab-ink)">
            {info.label} <span className="text-(--lab-muted) font-normal">· {info.unit}</span>
          </p>
          <dl className="mt-2 space-y-2 text-xs leading-relaxed text-(--lab-ink-dim)">
            <div>
              <dt className="font-medium text-(--lab-ink)">What it is</dt>
              <dd>{info.whatItIs}</dd>
            </div>
            <div>
              <dt className="font-medium text-(--lab-ink)">Why it matters</dt>
              <dd>{info.whyItMatters}</dd>
            </div>
            <div>
              <dt className="font-medium text-(--lab-ink)">How to read it</dt>
              <dd>{info.howToRead}</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
