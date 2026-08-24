import type { Metadata } from "next";
import { LabDashboard } from "@/components/lab/dashboard";

export const metadata: Metadata = {
  title: "Lab — Training data",
  description: "Readiness, charge, calendrier et protocole quotidien.",
};

export default function Page() {
  return <LabDashboard />;
}
