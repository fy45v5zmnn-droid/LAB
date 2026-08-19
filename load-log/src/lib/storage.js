import { useCallback, useSyncExternalStore } from "react";

const PREFIX = "loadlog:";

const listeners = new Map();
const cache = new Map();

function notify(key) {
  listeners.get(key)?.forEach((fn) => fn());
}

function subscribe(key, fn) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(fn);
  return () => listeners.get(key)?.delete(fn);
}

function read(key, fallback) {
  if (cache.has(key)) return cache.get(key);
  try {
    const raw = localStorage.getItem(key);
    const value = raw != null ? JSON.parse(raw) : fallback;
    cache.set(key, value);
    return value;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  cache.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded or storage unavailable — the in-memory cache still
    // serves this session so the UI stays consistent.
  }
  notify(key);
}

/**
 * localStorage-backed state, shared across every component reading the
 * same key. Reads lazily and keeps subscribers in sync through
 * useSyncExternalStore.
 */
export function useStored(key, fallback) {
  const fullKey = PREFIX + key;
  const getSnapshot = useCallback(() => read(fullKey, fallback), [fullKey, fallback]);
  const value = useSyncExternalStore(
    useCallback((fn) => subscribe(fullKey, fn), [fullKey]),
    getSnapshot,
    getSnapshot,
  );

  const set = useCallback(
    (updater) => {
      const prev = read(fullKey, fallback);
      write(fullKey, typeof updater === "function" ? updater(prev) : updater);
    },
    [fullKey, fallback],
  );

  return [value, set];
}

/** Read/write outside of React (e.g. inside the Strava sync routine). */
export const store = {
  get: (key, fallback) => read(PREFIX + key, fallback),
  set: (key, value) => write(PREFIX + key, value),
  remove: (key) => {
    cache.delete(PREFIX + key);
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* ignore */
    }
    notify(PREFIX + key);
  },
};

export function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
