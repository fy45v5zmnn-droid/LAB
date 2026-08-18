"use client";

import { useEffect, useRef, useState } from "react";
import { clearOverrides, getOverrides } from "@/lib/loadlog/engine";

export function DataPage({ onReset }: { onReset: () => void }) {
  const [previews, setPreviews] = useState<string[]>([]);
  const [count, setCount] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Mount-only hydration from localStorage — SSR has no signal.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCount(Object.keys(getOverrides()).length);
  }, []);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviews((p) => [...p, URL.createObjectURL(file)]);
  }
  function reset() {
    if (!confirm("Réinitialiser toutes les valeurs éditées aux données d'origine ?")) return;
    clearOverrides();
    onReset();
    setCount(0);
  }

  return (
    <section>
      <div className="mb-6">
        <div className="ll-mono mb-2 text-[10.5px] uppercase tracking-wide text-(--ll-signal)">Import &amp; données</div>
        <h2 className="ll-display text-[clamp(26px,5vw,38px)] uppercase leading-none tracking-tight">Mettre à jour</h2>
        <p className="mt-2 max-w-[62ch] text-[13.5px] leading-relaxed text-(--ll-muted)">
          Une page ne peut pas lire une capture toute seule — mais tu peux la garder à l&apos;écran ici pendant que tu recopies les
          chiffres directement dans <b className="text-(--ll-text-dim)">Charge</b> et <b className="text-(--ll-text-dim)">Records</b>{" "}
          (clique sur n&apos;importe quelle valeur pour l&apos;éditer).
        </p>
      </div>

      <div className="mb-7">
        <div className="mb-3 flex items-baseline justify-between gap-2.5">
          <div className="ll-mono flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wide text-(--ll-text-dim) before:h-px before:w-3.5 before:bg-(--ll-signal) before:content-['']">
            Capture d&apos;écran
          </div>
          <div className="ll-mono text-[10.5px] text-(--ll-faint)">aperçu local, non enregistré</div>
        </div>
        <div className="rounded-2xl border border-(--ll-line) bg-(--ll-panel) p-4">
          <label
            className="block cursor-pointer rounded-2xl border-[1.5px] border-dashed border-(--ll-line) px-4 py-6 text-center text-[12.5px] text-(--ll-muted) transition hover:border-(--ll-signal) hover:text-(--ll-text-dim)"
            onClick={() => fileRef.current?.click()}
          >
            <span className="mb-2 block text-[26px]">📸</span>
            <span>
              Dépose ou choisis une capture COROS / TrainingPeaks
              <br />
              pour l&apos;avoir sous les yeux pendant la saisie
            </span>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
          </label>
          {previews.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              {previews.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={src} alt="Capture importée" className="h-24 w-24 rounded-xl border border-(--ll-line) object-cover" />
              ))}
            </div>
          )}
          <div className="mt-3.5 text-xs leading-relaxed text-(--ll-muted)">
            L&apos;image reste dans cet onglet le temps de la session — elle n&apos;est ni envoyée ni stockée. Pour une mise à jour
            automatique, tu peux aussi me coller la capture directement dans la conversation.
          </div>
        </div>
      </div>

      <div className="mb-7">
        <div className="mb-3 flex items-baseline justify-between gap-2.5">
          <div className="ll-mono flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wide text-(--ll-text-dim) before:h-px before:w-3.5 before:bg-(--ll-signal) before:content-['']">
            Champs éditables
          </div>
        </div>
        <div className="rounded-2xl border border-(--ll-line) bg-(--ll-panel) p-4">
          <div className="text-xs leading-relaxed text-(--ll-muted)">
            Sont éditables : les stats COROS glissantes, la forme TrainingPeaks (ATL/CTL/TSB + ramps), le mois en cours, la
            répartition en zones, et les records — les valeurs qu&apos;un athlète met vraiment à jour semaine après semaine.
            L&apos;historique figé reste tel quel.
          </div>
          <div className="mt-4.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-(--ll-line-soft) pt-4">
            <span className="ll-mono text-[11.5px] text-(--ll-faint)">
              {count === 0 ? "0 valeur modifiée" : `${count} valeur${count > 1 ? "s" : ""} modifiée${count > 1 ? "s" : ""}`}
            </span>
            <button
              onClick={reset}
              className="ll-mono rounded-[11px] border border-(--ll-line) bg-transparent px-4 py-2 text-[12.5px] font-semibold text-(--ll-muted) transition hover:border-[#3a4456]"
            >
              Réinitialiser aux valeurs d&apos;origine
            </button>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-baseline justify-between gap-2.5">
          <div className="ll-mono flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wide text-(--ll-text-dim) before:h-px before:w-3.5 before:bg-(--ll-signal) before:content-['']">
            Feedback &amp; ajustements
          </div>
        </div>
        <div className="rounded-2xl border border-(--ll-line) bg-(--ll-panel) p-4 text-xs leading-relaxed text-(--ll-muted)">
          Le plan se règle tout seul à partir de ton ressenti du jour, saisi sur la page{" "}
          <b className="text-(--ll-text-dim)">Aujourd&apos;hui</b> : fatigue élevée sur 2 jours de suite → les prochaines séances
          qualité et renfo sont allégées automatiquement, avec la raison affichée. Tu peux toujours ignorer la suggestion depuis la
          bannière.
        </div>
      </div>
    </section>
  );
}
