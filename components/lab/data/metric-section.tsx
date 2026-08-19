"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Trash2 } from "lucide-react";
import { GlassCard } from "@/components/lab/ui/glass-card";
import { Button } from "@/components/lab/ui/button";
import { Field, Input, Select, Textarea } from "@/components/lab/ui/field";
import { InfoTooltip } from "@/components/lab/ui/info-tooltip";
import { EmptyState } from "@/components/lab/ui/empty-state";
import { useLabCollection } from "@/lib/lab/store";
import type { MetricInfo } from "@/lib/lab/metrics";
import { sortByDateAsc } from "@/lib/lab/aggregate";

export interface FieldConfig {
  key: string;
  label: string;
  type: "number" | "select" | "text";
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
}

interface MetricSectionProps<T extends { id: string; date: string; note?: string }> {
  title: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  storageKey: string;
  fields: FieldConfig[];
  info?: MetricInfo;
  summarize: (item: T) => string;
  buildEntry: (values: Record<string, string>, date: string, note: string) => T;
}

export function MetricSection<T extends { id: string; date: string; note?: string }>({
  title,
  description,
  icon: Icon,
  accent,
  storageKey,
  fields,
  info,
  summarize,
  buildEntry,
}: MetricSectionProps<T>) {
  const { items, add, remove } = useLabCollection<T>(storageKey);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [values, setValues] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const entry = buildEntry(values, date, note);
    add(entry);
    setValues({});
    setNote("");
  }

  const recent = sortByDateAsc(items).reverse().slice(0, 8);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_1fr]">
      <GlassCard accent={accent}>
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--card-accent)/15 text-(--card-accent)">
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <div className="flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="lab-display text-base font-semibold text-(--lab-ink)">{title}</h3>
              {info && <InfoTooltip info={info} />}
            </div>
            <p className="text-sm text-(--lab-muted)">{description}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
          <Field label="Date" htmlFor={`${storageKey}-date`}>
            <Input id={`${storageKey}-date`} type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </Field>
          {fields.map((f) => (
            <Field key={f.key} label={f.unit ? `${f.label} (${f.unit})` : f.label} htmlFor={`${storageKey}-${f.key}`}>
              {f.type === "select" ? (
                <Select
                  id={`${storageKey}-${f.key}`}
                  value={values[f.key] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                  required={f.required}
                >
                  <option value="" disabled>
                    Select…
                  </option>
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              ) : (
                <Input
                  id={`${storageKey}-${f.key}`}
                  type={f.type === "number" ? "number" : "text"}
                  step={f.step ?? (f.type === "number" ? "any" : undefined)}
                  min={f.min}
                  max={f.max}
                  placeholder={f.placeholder}
                  value={values[f.key] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                  required={f.required}
                />
              )}
            </Field>
          ))}
          <div className="col-span-2">
            <Field label="Note (optional)" htmlFor={`${storageKey}-note`}>
              <Textarea id={`${storageKey}-note`} value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
            </Field>
          </div>
          <div className="col-span-2 flex justify-end">
            <Button type="submit" variant="primary">
              Save entry
            </Button>
          </div>
        </form>
      </GlassCard>

      <GlassCard accent={accent} className="flex flex-col gap-3">
        <h4 className="text-xs font-medium uppercase tracking-wide text-(--lab-muted)">Recent entries</h4>
        {recent.length === 0 ? (
          <EmptyState icon={Icon} title="Nothing logged yet" message="Your saved entries will show up here." />
        ) : (
          <ul className="lab-scrollbar flex max-h-96 flex-col gap-1.5 overflow-y-auto pr-1">
            {recent.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-(--lab-line) bg-white/4 px-3 py-2 text-sm"
              >
                <div className="min-w-0">
                  <p className="text-(--lab-ink)">{summarize(item)}</p>
                  <p className="text-xs text-(--lab-muted)">{item.date}</p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  aria-label="Delete entry"
                  className="shrink-0 cursor-pointer rounded-lg p-1.5 text-(--lab-faint) transition-colors hover:bg-(--lab-critical)/15 hover:text-(--lab-critical)"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
    </div>
  );
}

export function numOrUndefined(v: string | undefined): number | undefined {
  if (v == null || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}
