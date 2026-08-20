"use client";

import { Sparkles, TriangleAlert } from "lucide-react";
import type { AdaptWindow } from "@/lib/loadlog/engine";
import { setAdaptOverridden } from "@/lib/loadlog/engine";

export function AdaptBanner({ sig, onDismiss }: { sig: AdaptWindow; onDismiss: () => void }) {
  if (sig.level === "low") return null;
  const high = sig.level === "high";
  const tone = high ? "230,103,103" : "250,178,25";
  const Icon = high ? Sparkles : TriangleAlert;

  return (
    <div
      className="mb-6 flex gap-3.5 rounded-[var(--ll-r-md)] p-4 backdrop-blur-xl"
      style={{ background: `rgba(${tone},0.09)`, border: `1px solid rgba(${tone},0.32)` }}
    >
      <Icon className="mt-0.5 size-4 flex-shrink-0" strokeWidth={2} style={{ color: `rgb(${tone})` }} />
      <div className="flex-1">
        <div className="text-[13px] leading-snug">
          <b style={{ color: `rgb(${tone})` }}>{high ? "Plan ajusté" : "Signal de fatigue léger"}</b>
          {" — "}
          <span className="text-(--ll-text-dim)">{sig.reason || "ressenti en baisse ces derniers jours"}.</span>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-(--ll-muted)">
          {high
            ? "Les prochaines séances qualité et renfo sont allégées automatiquement — chaque séance concernée porte un badge « Ajusté »."
            : "Rien n'est modifié pour l'instant. Continue à noter ton ressenti."}
        </p>
        {high && (
          <button
            onClick={() => {
              setAdaptOverridden();
              onDismiss();
            }}
            className="ll-mono mt-2.5 text-[10px] uppercase tracking-wide text-(--ll-faint) underline decoration-1 underline-offset-4 transition-colors hover:text-(--ll-text-dim)"
          >
            Ignorer et garder le plan initial
          </button>
        )}
      </div>
    </div>
  );
}
