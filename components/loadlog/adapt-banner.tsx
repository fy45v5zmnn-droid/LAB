"use client";

import type { AdaptWindow } from "@/lib/loadlog/engine";
import { setAdaptOverridden } from "@/lib/loadlog/engine";

export function AdaptBanner({ sig, onDismiss }: { sig: AdaptWindow; onDismiss: () => void }) {
  if (sig.level === "low") return null;
  const high = sig.level === "high";
  return (
    <div
      className="mb-5 flex gap-3 rounded-2xl border p-4"
      style={{
        borderColor: high ? "#3a1b22" : "#3a2f14",
        background: high
          ? "linear-gradient(120deg, #22101a, var(--ll-panel))"
          : "linear-gradient(120deg, #211a0c, var(--ll-panel))",
      }}
    >
      <span className="flex-shrink-0 text-lg">{high ? "🔧" : "🟡"}</span>
      <div className="flex-1">
        <div>
          <b className={high ? "text-(--ll-race)" : "text-(--ll-gym)"}>{high ? "Plan ajusté" : "Signal de fatigue léger"}</b>
          {" — "}
          {sig.reason || "ressenti en baisse ces derniers jours"}.
        </div>
        <div className="mt-1 text-[11.5px] leading-relaxed text-(--ll-muted)">
          {high
            ? "Les prochaines séances qualité et renfo sont allégées automatiquement (voir le badge sur chaque séance concernée)."
            : "Rien n'est modifié pour l'instant — continue à suivre ton ressenti."}
        </div>
        {high && (
          <button
            onClick={() => {
              setAdaptOverridden();
              onDismiss();
            }}
            className="ll-mono mt-2 inline-block text-[10px] text-(--ll-faint) underline decoration-1 underline-offset-2 hover:text-(--ll-text-dim)"
          >
            Ignorer et garder le plan initial
          </button>
        )}
      </div>
    </div>
  );
}
