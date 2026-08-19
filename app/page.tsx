import type { Metadata } from "next";
import { LabShell } from "@/components/lab/layout/shell";
import { Overview } from "@/components/lab/dashboard/overview";

export const metadata: Metadata = {
  title: "Overview",
  description: "Sleep, HRV, health, running, cycling and how you feel — one precise, private dashboard.",
};

export default function Home() {
  return (
    <LabShell>
      <Overview />
    </LabShell>
  );
}
