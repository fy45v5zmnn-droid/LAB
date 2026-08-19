import { Bike, Dumbbell, Flag, Footprints, Moon } from "lucide-react";
import type { DayStatus, SessionType } from "@/lib/lab/types";

export const SESSION_ICON: Record<SessionType, typeof Footprints> = {
  run: Footprints,
  bike: Bike,
  gym: Dumbbell,
  rest: Moon,
  race: Flag,
};

export const SESSION_ACCENT: Record<SessionType, string> = {
  run: "var(--lab-run)",
  bike: "var(--lab-bike)",
  gym: "var(--lab-gym)",
  rest: "var(--lab-rest)",
  race: "var(--lab-race)",
};

export const STATUS_META: Record<DayStatus, { label: string; accent: string }> = {
  planned: { label: "Planned", accent: "var(--lab-muted)" },
  done: { label: "Done", accent: "var(--lab-good)" },
  partial: { label: "Partial", accent: "var(--lab-warning)" },
  skipped: { label: "Skipped", accent: "var(--lab-faint)" },
  sick: { label: "Sick", accent: "var(--lab-critical)" },
  rest: { label: "Rest", accent: "var(--lab-rest)" },
};
