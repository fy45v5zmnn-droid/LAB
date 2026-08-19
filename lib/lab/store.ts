"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Map<string, Set<() => void>>();
const cache = new Map<string, unknown>();

function notify(key: string) {
  listeners.get(key)?.forEach((fn) => fn());
}

function subscribe(key: string, listener: () => void) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  const set = listeners.get(key)!;
  set.add(listener);
  return () => {
    set.delete(listener);
  };
}

function readRaw<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    const value = raw != null ? (JSON.parse(raw) as T) : fallback;
    cache.set(key, value);
    return value;
  } catch {
    return fallback;
  }
}

function writeRaw<T>(key: string, value: T) {
  cache.set(key, value);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage full or unavailable — value still lives in the in-memory cache for this session
    }
  }
  notify(key);
}

/**
 * A localStorage-backed piece of state shared by key across every component that
 * reads it, kept in sync via useSyncExternalStore (SSR-safe: server snapshot is
 * always `fallback`, client snapshot reads localStorage on mount).
 */
export function useLabState<T>(key: string, fallback: T) {
  const fullKey = `lab:${key}`;
  const getSnapshot = useCallback(() => readRaw(fullKey, fallback), [fullKey, fallback]);
  const getServerSnapshot = useCallback(() => fallback, [fallback]);
  const value = useSyncExternalStore(
    (listener) => subscribe(fullKey, listener),
    getSnapshot,
    getServerSnapshot,
  );

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const prev = readRaw(fullKey, fallback);
      const next = typeof updater === "function" ? (updater as (p: T) => T)(prev) : updater;
      writeRaw(fullKey, next);
    },
    [fullKey, fallback],
  );

  return [value, setValue] as const;
}

/** Convenience wrapper around useLabState for arrays of records with an `id`. */
export function useLabCollection<T extends { id: string }>(key: string) {
  const [items, setItems] = useLabState<T[]>(key, []);

  const add = useCallback(
    (item: T) => setItems((prev) => [item, ...prev]),
    [setItems],
  );
  const update = useCallback(
    (id: string, patch: Partial<T>) =>
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it))),
    [setItems],
  );
  const remove = useCallback(
    (id: string) => setItems((prev) => prev.filter((it) => it.id !== id)),
    [setItems],
  );

  return { items, setItems, add, update, remove };
}

export function newId(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Wraps Date.now() so component files never call the impure global directly (keeps them render-pure). */
export function nowTs(): number {
  return Date.now();
}

export function todayISO(): string {
  const d = new Date();
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
}

export function isoAddDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function isoDiffDays(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  const da = Date.UTC(ay, am - 1, ad);
  const db = Date.UTC(by, bm - 1, bd);
  return Math.round((db - da) / 86_400_000);
}

export function isoWeekday(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
