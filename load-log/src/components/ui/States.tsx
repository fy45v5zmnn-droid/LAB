import type { ReactNode } from "react";
import { GlassCard } from "./GlassCard";

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <GlassCard className="flex flex-col items-center px-6 py-10 text-center">
      <span className="grad-bg mb-4 block size-10 rounded-full opacity-25" />
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-[38ch] text-[13px] leading-relaxed text-ink-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </GlassCard>
  );
}

/** Skeleton shaped like the chart card it stands in for. */
export function ChartSkeleton({ height = 200 }: { height?: number }) {
  return (
    <GlassCard className="p-5">
      <div className="skeleton h-3 w-28" />
      <div className="skeleton mt-4 w-full" style={{ height }} />
    </GlassCard>
  );
}

export function TileSkeleton() {
  return (
    <GlassCard className="p-4">
      <div className="skeleton h-2.5 w-16" />
      <div className="skeleton mt-3 h-6 w-20" />
    </GlassCard>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-low/25 bg-low/8 px-4 py-3 text-[13px] leading-relaxed text-low">
      {children}
    </div>
  );
}
