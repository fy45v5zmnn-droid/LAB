import { Reveal } from "@/components/cadence/reveal";

const stats = [
  { value: "3", label: "sports tracked in one place" },
  { value: "Daily", label: "recovery scored from HRV + sleep" },
  { value: "0", label: "spreadsheets required" },
];

export function StatStrip() {
  return (
    <Reveal className="border-y border-(--cad-line) bg-(--cad-ink-2)">
      <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-(--cad-line) px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {stats.map((s) => (
          <div key={s.label} className="flex items-center gap-3 py-6 sm:justify-center sm:py-8">
            <span className="cad-mono text-2xl font-semibold text-(--cad-accent)">{s.value}</span>
            <span className="text-sm text-(--cad-muted)">{s.label}</span>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
