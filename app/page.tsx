import type { Metadata } from "next";
import { LabShell } from "@/components/lab/layout/shell";
import { Overview } from "@/components/lab/dashboard/overview";

export const metadata: Metadata = {
  // The root layout's title template does not apply to the segment that defines
  // it, so the homepage spells out the full title itself.
  title: "Overview · The Lab",
  description: "Sleep, HRV, health, running, cycling and how you feel — one precise, private dashboard.",
};

export default function Home() {
  return (
    <LabShell>
      <Overview />
    </LabShell>
  );
}
