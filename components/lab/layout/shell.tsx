import type { ReactNode } from "react";
import { LabNav } from "@/components/lab/layout/nav";

export function LabShell({ children }: { children: ReactNode }) {
  return (
    <div className="lab min-h-screen">
      <div className="lab-aurora" aria-hidden>
        <div className="lab-aurora-blob" />
        <div className="lab-aurora-veil" />
      </div>
      <LabNav />
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 sm:pt-8">{children}</main>
    </div>
  );
}
