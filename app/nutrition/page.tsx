import type { Metadata } from "next";
import { LabShell } from "@/components/lab/layout/shell";
import { NutritionPage } from "@/components/lab/nutrition/nutrition-page";

export const metadata: Metadata = {
  title: "Nutrition",
  description: "Macro and hydration targets that scale with your weight and training, plus race-week carb loading guidance.",
};

export default function Page() {
  return (
    <LabShell>
      <NutritionPage />
    </LabShell>
  );
}
