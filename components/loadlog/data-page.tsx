"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, RotateCcw, TriangleAlert } from "lucide-react";
import { alerts, nutritionTargets as N, shortDate } from "@/lib/loadlog/plan";
import { clearOverrides, getOverrides } from "@/lib/loadlog/engine";
import { Glass, PageHead, SectionHead } from "./ui";

const DAY_KINDS = [
  { key: "bigDay" as const, label: "Grosse journée", tone: "var(--ll-strength)" },
  { key: "easyDay" as const, label: "Journée facile", tone: "var(--ll-run)" },
  { key: "restDay" as const, label: "Repos", tone: "var(--ll-neutral)" },
];

export function DataPage({ onReset }: { onReset: () => void }) {
  const [previews, setPreviews] = useState<string[]>([]);
  const [count, setCount] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Mount-only hydration from localStorage — SSR has no signal.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCount(Object.keys(getOverrides()).length);
  }, []);

  // Object URLs are revoked on unmount so the previews don't leak.
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p)), [previews]);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviews((p) => [...p, URL.createObjectURL(file)]);
  }
  function reset() {
    if (!confirm("Réinitialiser toutes les valeurs éditées aux données du plan ?")) return;
    clearOverrides();
    onReset();
    setCount(0);
  }

  return (
    <section>
      <PageHead
        eyebrow="Réglages & repères"
        title="Données"
        lead="Les seuils d'alerte du plan, les cibles nutrition, et de quoi remettre les valeurs éditées à leur état d'origine."
      />

      {/* Red flags */}
      <div className="mb-7">
        <SectionHead title="Feux rouges" note="surveillance quotidienne" />
        <Glass className="p-5">
          <ul className="flex flex-col gap-3">
            {alerts.redFlags.map((f) => (
              <li key={f} className="flex gap-3">
                <TriangleAlert className="mt-0.5 size-3.5 flex-shrink-0 text-(--ll-warn)" strokeWidth={2} />
                <span className="text-[12.5px] leading-relaxed text-(--ll-text-dim)">{f}</span>
              </li>
            ))}
          </ul>
          <div
            className="mt-4 rounded-[var(--ll-r-sm)] px-3.5 py-3 text-[12px] font-medium leading-relaxed"
            style={{ background: "rgba(230,103,103,0.1)", border: "1px solid rgba(230,103,103,0.32)", color: "#f0a9a9" }}
          >
            {alerts.rule}
          </div>
        </Glass>
      </div>

      {/* Nutrition */}
      <div className="mb-7">
        <SectionHead title="Cibles nutrition" note="par type de journée" />
        <div className="mb-2.5 grid gap-2.5 sm:grid-cols-3">
          {DAY_KINDS.map(({ key, label, tone }) => {
            const t = N[key];
            return (
              <Glass key={key} className="p-4" radius="md">
                <div className="flex items-center gap-2">
                  <i className="h-2 w-2 rounded-full" style={{ background: tone }} />
                  <span className="text-[12px] font-medium">{label}</span>
                </div>
                <div className="ll-num mt-3 text-[24px] font-semibold leading-none" style={{ color: tone }}>
                  {t.carbsG}
                  <span className="ll-mono ml-1 text-[10px] font-normal text-(--ll-muted)">g gluc.</span>
                </div>
                <div className="ll-mono mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-(--ll-faint)">
                  <span>{t.proteinG} g prot.</span>
                  <span>{t.fatG} g lip.</span>
                  <span>{t.kcal} kcal</span>
                </div>
              </Glass>
            );
          })}
        </div>

        <Glass className="p-5" radius="md">
          <div className="grid gap-4 sm:grid-cols-3">
            <Mini label="Pendant séance qualité" value={`${N.intraCarbsPerHour.quality} g/h`} />
            <Mini label="Sortie longue (dès S4)" value={`${N.intraCarbsPerHour.longRunFromS4} g/h`} />
            <Mini
              label={`Après séance (${N.postSession.windowMin} min)`}
              value={`${N.postSession.carbsG} g + ${N.postSession.proteinG} g`}
            />
          </div>
          <div className="mt-4 border-t border-(--ll-line-soft) pt-4 text-[12px] leading-relaxed text-(--ll-muted)">
            Charge glucidique : <b className="text-(--ll-text-dim)">{N.carbLoad.carbsG} g</b> les{" "}
            {N.carbLoad.days.map(shortDate).join(" et ")}.
          </div>
        </Glass>
      </div>

      {/* Screenshot helper */}
      <div className="mb-7">
        <SectionHead title="Capture d'écran" note="aperçu local, non enregistré" />
        <Glass className="p-4">
          <button
            onClick={() => fileRef.current?.click()}
            className="block w-full cursor-pointer rounded-[var(--ll-r-md)] border border-dashed border-(--ll-line) px-4 py-7 text-center transition hover:border-(--ll-signal-line)"
          >
            <Camera className="mx-auto size-6 text-(--ll-muted)" strokeWidth={1.6} />
            <span className="mt-2.5 block text-[12.5px] leading-relaxed text-(--ll-muted)">
              Garde une capture COROS ou TrainingPeaks sous les yeux
              <br />
              pendant que tu reportes les chiffres
            </span>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
          </button>
          {previews.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              {previews.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={src}
                  alt="Capture importée"
                  className="h-24 w-24 rounded-[var(--ll-r-sm)] border border-(--ll-line) object-cover"
                />
              ))}
            </div>
          )}
          <p className="mt-3.5 text-[11.5px] leading-relaxed text-(--ll-muted)">
            L&apos;image reste dans cet onglet le temps de la session — elle n&apos;est ni envoyée ni stockée.
          </p>
        </Glass>
      </div>

      {/* Reset */}
      <div>
        <SectionHead title="Valeurs éditées" />
        <Glass className="p-5">
          <p className="text-[12.5px] leading-relaxed text-(--ll-muted)">
            Les records, l&apos;état de départ et les repères de forme sont éditables : clique sur une valeur pour la corriger.
            Le plan lui-même — séances, allures, cibles hebdo — reste tel qu&apos;il a été construit.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-(--ll-line-soft) pt-4">
            <span className="ll-mono text-[11px] text-(--ll-faint)">
              {count === 0 ? "aucune valeur modifiée" : `${count} valeur${count > 1 ? "s" : ""} modifiée${count > 1 ? "s" : ""}`}
            </span>
            <button
              onClick={reset}
              className="ll-mono inline-flex items-center gap-2 rounded-full border border-(--ll-line) px-4 py-2 text-[11.5px] font-semibold text-(--ll-muted) transition hover:border-(--ll-line-strong) hover:text-(--ll-text-dim)"
            >
              <RotateCcw className="size-3.5" strokeWidth={2} />
              Réinitialiser
            </button>
          </div>
        </Glass>
      </div>
    </section>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="ll-mono text-[9.5px] uppercase tracking-[0.14em] text-(--ll-faint)">{label}</div>
      <div className="ll-mono mt-1.5 text-[14px] font-semibold text-(--ll-text)">{value}</div>
    </div>
  );
}
