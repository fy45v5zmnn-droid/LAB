import type { Metadata } from "next";
import { LabShell } from "@/components/lab/layout/shell";
import { DataPage } from "@/components/lab/data/data-page";

export const metadata: Metadata = {
  title: "Data & Screenshots",
  description: "Log sleep, HRV, health, running, cycling and feelings precisely, or import a screenshot.",
};

export default function Page() {
  return (
    <LabShell>
      <DataPage />
    </LabShell>
  );
}
