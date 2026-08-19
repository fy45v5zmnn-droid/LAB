import { isoAddDays, isoDiffDays, todayISO } from "@/lib/lab/store";

export function sortByDateAsc<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export function latestByDate<T extends { date: string }>(items: T[]): T | undefined {
  return sortByDateAsc(items).at(-1);
}

export function withinLastDays<T extends { date: string }>(items: T[], days: number): T[] {
  const today = todayISO();
  return items.filter((it) => {
    const diff = isoDiffDays(it.date, today);
    return diff >= 0 && diff < days;
  });
}

export function sumBy<T>(items: T[], pick: (t: T) => number | undefined): number {
  return items.reduce((acc, it) => acc + (pick(it) ?? 0), 0);
}

/** Last N chronological values of a field, for sparklines / baselines. */
export function recentValues<T extends { date: string }>(items: T[], pick: (t: T) => number | undefined, n: number): number[] {
  return sortByDateAsc(items)
    .map(pick)
    .filter((v): v is number => v != null)
    .slice(-n);
}

/** Daily training-minutes series for the last `days` days (oldest first), for ACWR. */
export function buildDailyLoadMinutes(
  sources: { date: string; durationMin: number }[][],
  days: number,
): number[] {
  const today = todayISO();
  const totals = new Map<string, number>();
  for (const list of sources) {
    for (const e of list) {
      totals.set(e.date, (totals.get(e.date) ?? 0) + (e.durationMin || 0));
    }
  }
  const series: number[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = isoAddDays(today, -i);
    series.push(totals.get(d) ?? 0);
  }
  return series;
}
