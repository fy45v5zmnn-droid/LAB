import type { Metadata } from "next";
import { Dashboard } from "@/components/loadlog/dashboard";

export const metadata: Metadata = {
  title: "Load Log",
  description: "Training and recovery cockpit for the Semi de Lausanne build.",
};

export default function LoadLogPage() {
  return <Dashboard />;
}
