"use client";

import { useEffect, useState } from "react";
import { GlowCard } from "@/components/ui/spotlight-card";
import {
  FEEL_OPTS,
  FEEL_TAGS,
  type DatedFeedback,
  loadFeedbackHistory,
  saveFeedbackEntry,
  todayISO,
} from "@/lib/loadlog/engine";

/** Low feel = high fatigue, so the scale runs bad -> good left to right. */
function feelColor(v: number): string {
  if (v <= 2) return "var(--ll-bad)";
  if (v === 3) return "var(--ll-warn)";
  return "var(--ll-good)";
}

export function FeelCard({ onChange }: { onChange?: () => void }) {
  const [history, setHistory] = useState<DatedFeedback[]>([]);
  const [mounted, setMounted] = useState(false);
  const [feel, setFeel] = useState<number | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState("");

  function refresh() {
    const h = loadFeedbackHistory();
    setHistory(h);
    const entry = h.find((e) => e.date === todayISO());
    if (entry) {
      setFeel(entry.feel);
      setTags(entry.tags || []);
      setNote(entry.note || "");
    }
  }
  useEffect(() => {
    // Mount-only hydration from localStorage — after first client render to
    // avoid SSR/client markup mismatches.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    setMounted(true);
  }, []);

  const today = history.find((h) => h.date === todayISO());

  function toggleTag(t: string) {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }
  function save() {
    if (feel == null) return;
    saveFeedbackEntry({ feel, tags, note: note.trim() });
    refresh();
    onChange?.();
  }

  return (
    <GlowCard customSize glowColor="purple" className="ll-glass w-full h-auto min-h-0 aspect-auto p-5">
      {!mounted ? (
        <div className="text-[12.5px] text-(--ll-faint)">Chargement…</div>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-5 gap-1.5">
            {FEEL_OPTS.map((o) => {
              const active = feel === o.v;
              const c = feelColor(o.v);
              return (
                <button
                  key={o.v}
                  onClick={() => setFeel(o.v)}
                  aria-pressed={active}
                  className="ll-inset rounded-[var(--ll-r-sm)] px-1 py-3 text-center transition"
                  style={active ? { background: `${c}1f`, borderColor: `${c}66` } : undefined}
                >
                  <span
                    className="ll-num block text-[17px] font-semibold leading-none"
                    style={{ color: active ? c : "var(--ll-faint)" }}
                  >
                    {o.v}
                  </span>
                  <span
                    className={`ll-mono mt-1.5 block text-[8px] uppercase tracking-[0.1em] ${
                      active ? "text-(--ll-text)" : "text-(--ll-muted)"
                    }`}
                  >
                    {o.lb}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {FEEL_TAGS.map((t) => {
              const on = tags.includes(t);
              return (
                <button
                  key={t}
                  onClick={() => toggleTag(t)}
                  aria-pressed={on}
                  className={`rounded-full border px-3 py-1.5 text-[11.5px] transition ${
                    on
                      ? "border-(--ll-signal-line) bg-(--ll-signal-soft) text-(--ll-text)"
                      : "border-(--ll-line) text-(--ll-muted) hover:border-(--ll-line-strong) hover:text-(--ll-text-dim)"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Un mot sur la séance, le sommeil, une gêne…"
            className="ll-inset min-h-[64px] w-full resize-y rounded-[var(--ll-r-sm)] p-3 text-[13px] text-(--ll-text) outline-none transition placeholder:text-(--ll-faint) focus:border-(--ll-signal-line)"
          />

          <button
            onClick={save}
            disabled={feel == null}
            className={`ll-mono mt-3 w-full rounded-full px-4 py-2.5 text-[12px] font-semibold transition ${
              feel == null
                ? "cursor-not-allowed border border-(--ll-line) text-(--ll-faint)"
                : "text-[#04212f] hover:brightness-110"
            }`}
            style={feel == null ? undefined : { background: "var(--ll-signal)" }}
          >
            {feel == null ? "Choisis d'abord un niveau" : today ? "Mettre à jour" : "Enregistrer mon ressenti"}
          </button>

          {history.length > 0 && (
            <div className="ll-scroll mt-4 flex max-h-[210px] flex-col gap-3 overflow-y-auto border-t border-(--ll-line-soft) pt-4">
              {history
                .slice(-6)
                .reverse()
                .map((h) => {
                  const opt = FEEL_OPTS.find((o) => o.v === h.feel);
                  return (
                    <div key={h.date} className="flex items-start gap-3 text-xs">
                      <span className="ll-mono w-11 flex-shrink-0 pt-0.5 text-[10px] text-(--ll-faint)">
                        {h.date.slice(5).replace("-", "/")}
                      </span>
                      <span
                        className="ll-num mt-px flex size-5 flex-shrink-0 items-center justify-center rounded-full text-[10px] font-semibold"
                        style={{ background: `${feelColor(h.feel)}22`, color: feelColor(h.feel) }}
                      >
                        {h.feel}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-(--ll-text-dim)">
                          {h.note || <span className="text-(--ll-faint)">{opt?.lb ?? "sans note"}</span>}
                        </div>
                        {h.tags && h.tags.length > 0 && (
                          <div className="ll-mono mt-1 text-[10px] text-(--ll-faint)">{h.tags.join(" · ")}</div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </>
      )}
    </GlowCard>
  );
}
