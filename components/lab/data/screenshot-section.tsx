"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, Trash2, Upload } from "lucide-react";
import { GlassCard } from "@/components/lab/ui/glass-card";
import { Button } from "@/components/lab/ui/button";
import { Field, Input, Select, Textarea } from "@/components/lab/ui/field";
import { EmptyState } from "@/components/lab/ui/empty-state";
import { Pill } from "@/components/lab/ui/pill";
import { useImageUrl } from "@/lib/lab/use-image-url";
import { deleteImageBlob, prepareImage, saveImageBlob } from "@/lib/lab/image-db";
import { newId, todayISO, useLabCollection } from "@/lib/lab/store";
import type { ImportCategory, ScreenshotImport } from "@/lib/lab/types";
import { sortByDateAsc } from "@/lib/lab/aggregate";

const CATEGORIES: { value: ImportCategory; label: string; accent: string }[] = [
  { value: "sleep", label: "Sleep", accent: "var(--lab-sleep)" },
  { value: "hrv", label: "HRV", accent: "var(--lab-hrv)" },
  { value: "health", label: "Health", accent: "var(--lab-health)" },
  { value: "run", label: "Running", accent: "var(--lab-run)" },
  { value: "bike", label: "Cycling", accent: "var(--lab-bike)" },
  { value: "nutrition", label: "Nutrition", accent: "var(--lab-nutrition)" },
  { value: "other", label: "Other", accent: "var(--lab-muted)" },
];

export function ScreenshotSection() {
  const { items, add, remove } = useLabCollection<ScreenshotImport>("imports");
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [category, setCategory] = useState<ImportCategory>("sleep");
  const [label, setLabel] = useState("");
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  function onPickFile(f: File | undefined) {
    if (!f) return;
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    if (!label) setLabel(f.name.replace(/\.[^.]+$/, ""));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    try {
      const { blob, width, height } = await prepareImage(file);
      const imageId = newId("img");
      await saveImageBlob(imageId, blob);
      add({
        id: newId("imp"),
        imageId,
        category,
        label: label || "Screenshot",
        date,
        note: note || undefined,
        createdAt: Date.now(),
        width,
        height,
      });
      setFile(null);
      setPreviewUrl(null);
      setLabel("");
      setNote("");
      if (fileRef.current) fileRef.current.value = "";
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(item: ScreenshotImport) {
    remove(item.id);
    await deleteImageBlob(item.imageId).catch(() => {});
  }

  const recent = sortByDateAsc(items).reverse();

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.3fr]">
      <GlassCard accent="var(--lab-violet)">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--lab-violet)/15 text-(--lab-violet)">
            <Camera className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h3 className="lab-display text-base font-semibold text-(--lab-ink)">Import a screenshot</h3>
            <p className="text-sm text-(--lab-muted)">Drop in a screenshot from your watch or app — it&apos;s stored privately on this device only.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label
            htmlFor="screenshot-file"
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-(--lab-line) bg-white/4 px-4 py-6 text-center transition-colors hover:bg-white/6"
          >
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- local blob preview
              <img src={previewUrl} alt="Selected screenshot preview" className="max-h-40 rounded-lg object-contain" />
            ) : (
              <>
                <Upload className="h-5 w-5 text-(--lab-muted)" aria-hidden />
                <span className="text-sm text-(--lab-ink-dim)">Click to choose an image</span>
              </>
            )}
            <input
              ref={fileRef}
              id="screenshot-file"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => onPickFile(e.target.files?.[0])}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Category" htmlFor="screenshot-category">
              <Select id="screenshot-category" value={category} onChange={(e) => setCategory(e.target.value as ImportCategory)}>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Date" htmlFor="screenshot-date">
              <Input id="screenshot-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </Field>
          </div>
          <Field label="Label" htmlFor="screenshot-label">
            <Input id="screenshot-label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Garmin sleep report" />
          </Field>
          <Field label="Note (optional)" htmlFor="screenshot-note">
            <Textarea id="screenshot-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
          </Field>
          <div className="flex justify-end">
            <Button type="submit" variant="primary" disabled={!file || busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
              Save screenshot
            </Button>
          </div>
        </form>
      </GlassCard>

      <GlassCard accent="var(--lab-violet)" className="flex flex-col gap-3">
        <h4 className="text-xs font-medium uppercase tracking-wide text-(--lab-muted)">Gallery · {items.length}</h4>
        {recent.length === 0 ? (
          <EmptyState icon={Camera} title="No screenshots yet" message="Imported images will appear here, newest first." />
        ) : (
          <ul className="lab-scrollbar grid max-h-[32rem] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
            {recent.map((item) => (
              <GalleryItem key={item.id} item={item} onDelete={() => handleDelete(item)} />
            ))}
          </ul>
        )}
      </GlassCard>
    </div>
  );
}

function GalleryItem({ item, onDelete }: { item: ScreenshotImport; onDelete: () => void }) {
  const url = useImageUrl(item.imageId);
  const meta = CATEGORIES.find((c) => c.value === item.category);
  return (
    <li className="group relative overflow-hidden rounded-xl border border-(--lab-line) bg-white/4">
      <div className="aspect-[4/5] w-full overflow-hidden bg-black/20">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- locally stored blob URL
          <img src={url} alt={item.label} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-(--lab-faint)">
            <Camera className="h-5 w-5" aria-hidden />
          </span>
        )}
      </div>
      <div className="flex items-center justify-between gap-1 p-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-(--lab-ink)">{item.label}</p>
          <p className="text-[10px] text-(--lab-muted)">{item.date}</p>
        </div>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${item.label}`}
          className="shrink-0 cursor-pointer rounded-lg p-1 text-(--lab-faint) opacity-0 transition-opacity hover:bg-(--lab-critical)/15 hover:text-(--lab-critical) focus-visible:opacity-100 group-hover:opacity-100"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
      {meta && (
        <div className="absolute left-1.5 top-1.5">
          <Pill accent={meta.accent}>{meta.label}</Pill>
        </div>
      )}
    </li>
  );
}
