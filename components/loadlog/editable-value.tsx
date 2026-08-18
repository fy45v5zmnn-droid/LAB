"use client";

import { useEffect, useRef, useState } from "react";
import { getOverrides, setOverride } from "@/lib/loadlog/engine";

interface EditableValueProps {
  storageKey: string;
  defaultValue: string;
  className?: string;
  onSaved?: (value: string) => void;
}

/**
 * A value that becomes an <input> on click and persists to localStorage.
 * Renders `defaultValue` on the server and during first paint, then swaps in
 * any saved override after mount — avoids SSR/client hydration mismatches
 * from reading localStorage.
 */
export function EditableValue({ storageKey, defaultValue, className, onSaved }: EditableValueProps) {
  const [value, setValue] = useState(defaultValue);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Mount-only hydration from localStorage — SSR has no signal.
    const ov = getOverrides();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (ov[storageKey] !== undefined) setValue(ov[storageKey]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  function commit() {
    const next = draft.trim() || value;
    setValue(next);
    setEditing(false);
    setOverride(storageKey, next);
    onSaved?.(next);
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        className="ll-editable-input"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") setEditing(false);
        }}
        style={{ width: `${Math.max(3, draft.length + 1)}ch` }}
      />
    );
  }

  return (
    <span
      className={`ll-editable ${className || ""}`}
      tabIndex={0}
      onClick={() => {
        setDraft(value);
        setEditing(true);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          setDraft(value);
          setEditing(true);
        }
      }}
    >
      {value}
    </span>
  );
}
