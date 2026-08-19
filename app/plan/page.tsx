import type { Metadata } from "next";
import { LabShell } from "@/components/lab/layout/shell";
import { PlanPage } from "@/components/lab/plan/plan-page";

export const metadata: Metadata = {
  title: "Training Plan",
  description: "An editable half-marathon training plan that adapts when you're sick or need a change.",
};

export default function Page() {
  return (
    <LabShell>
      <PlanPage />
    </LabShell>
  );
}
