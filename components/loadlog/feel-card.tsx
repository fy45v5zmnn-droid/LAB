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

export function FeelCard({ onChange }: { onChange?: () => void }) {
  const [history, setHistory] = useState<DatedFeedback[]>([]);
  const [mounted, setMounted] = useState(false);
  const [feel, setFeel] = useState<number | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState("");

  function refresh() {
    const h = loadFeedbackHistory();
    setHistory(h);
    const today = h.find((e) => e.date === todayISO());
    if (today) {
      setFeel(today.feel);
      setTags(today.tags || []);
      setNote(today.note || "");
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
    if (feel == null) {
      alert("Choisis d'abord comment tu te sens.");
      return;
    }
    saveFeedbackEntry({ feel, tags, note: note.trim() });
    refresh();
    onChange?.();
  }

  return (
    <GlowCard customSize glowColor="purple" className="w-full h-auto min-h-0 aspect-auto p-4">
      {!mounted ? (
        <div className="text-[12.5px] text-(--ll-faint)">Chargement…</div>
      ) : (
        <>
          <div className="mb-3.5 flex gap-1.5">
            {FEEL_OPTS.map((o) => (
              <button
                key={o.v}
                onClick={() => setFeel(o.v)}
                className={`flex-1 rounded-xl border px-1 py-2.5 text-center transition ${
                  feel === o.v ? "border-(--ll-signal) bg-(--ll-signal-dim)" : "border-(--ll-line) bg-(--ll-panel-2) hover:border-[#3a4456]"
                }`}
              >
                <span className="block text-[19px] leading-none">{o.em}</span>
                <span className={`ll-mono mt-1 block text-[8.5px] uppercase tracking-wide ${feel === o.v ? "text-(--ll-text)" : "text-(--ll-muted)"}`}>
                  {o.lb}
                </span>
              </button>
            ))}
          </div>

          <div className="mb-3.5 flex flex-wrap gap-1.5">
            {FEEL_TAGS.map((t) => (
              <button
                key={t}
                onClick={() => toggleTag(t)}
                className={`rounded-full border px-3 py-1.5 text-[11.5px] transition ${
                  tags.includes(t)
                    ? "border-[#ff6a6a] bg-[#2a1119] text-[#ffb4c0]"
                    : "border-(--ll-line) bg-(--ll-panel-2) text-(--ll-muted) hover:border-[#3a4456]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Un mot sur la séance, le sommeil, une gêne…"
            className="ll-motion-safe min-h-[66px] w-full resize-y rounded-xl border border-(--ll-line) bg-(--ll-panel-2) p-3 text-[13.5px] text-(--ll-text) outline-none focus:border-(--ll-signal)"
          />

          <div className="mt-3">
            <button
              onClick={save}
              className="ll-mono w-full rounded-[11px] border border-(--ll-line) bg-(--ll-signal) px-0 py-2.5 text-[12.5px] font-semibold text-[#031521] transition hover:brightness-110"
            >
              {today ? "Mettre à jour" : "Enregistrer mon ressenti"}
            </button>
          </div>

          {history.length > 0 && (
            <div className="mt-4 flex max-h-[220px] flex-col gap-2.5 overflow-y-auto border-t border-(--ll-line-soft) pt-3.5">
              {history
                .slice(-6)
                .reverse()
                .map((h) => {
                  const opt = FEEL_OPTS.find((o) => o.v === h.feel);
                  return (
                    <div key={h.date} className="flex items-start gap-2.5 text-xs text-(--ll-muted)">
                      <span className="ll-mono w-14 flex-shrink-0 pt-0.5 text-[10px] text-(--ll-faint)">{h.date.slice(5)}</span>
                      <span className="text-base">{opt ? opt.em : "—"}</span>
                      <div className="flex-1 text-(--ll-text-dim)">
                        {h.note ? h.note : <span className="text-(--ll-faint)">(sans note)</span>}
                        {h.tags && h.tags.length > 0 && (
                          <div className="ll-mono mt-0.5 text-[10px] text-(--ll-faint)">{h.tags.join(" · ")}</div>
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
