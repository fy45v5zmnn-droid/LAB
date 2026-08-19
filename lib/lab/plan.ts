import type { DayStatus, PlanDay, PlanPhase, PlanSession, PlanSettings } from "@/lib/lab/types";
import { formatPaceSecPerKm, goalPaceSecPerKm } from "@/lib/lab/metrics";
import { isoAddDays, isoDiffDays, isoWeekday, newId, todayISO } from "@/lib/lab/store";

export function defaultPlanSettings(): PlanSettings {
  return {
    raceName: "Half Marathon",
    raceDateISO: isoAddDays(todayISO(), 14),
    goalTimeMin: 120,
    longRunWeekday: 0, // Sunday
    planStartISO: todayISO(),
    generatedAt: Date.now(),
  };
}

function phaseForDaysToRace(daysToRace: number): PlanPhase {
  if (daysToRace <= 0) return "race-day";
  if (daysToRace <= 6) return "race-week";
  if (daysToRace <= 14) return "taper";
  if (daysToRace <= 28) return "peak";
  if (daysToRace <= 49) return "build";
  return "base";
}

function session(type: PlanSession["type"], title: string, opts: Partial<PlanSession> = {}): PlanSession {
  return { id: newId("ses"), type, title, ...opts };
}

/** Fixed countdown template for the final week — a taper sharpens by day-to-race, not weekday. */
function raceWeekSession(daysToRace: number, goalPace: number): PlanSession[] {
  const strideNote = "4-6 x 100m relaxed strides, full recovery — not a workout, just a wake-up call for the legs.";
  switch (daysToRace) {
    case 6:
      return [session("run", "Easy run", { detail: "35-40 min, conversational effort.", durationMin: 38 })];
    case 5:
      return [session("run", "Easy + strides", { detail: `30 min easy, then ${strideNote}`, durationMin: 30 })];
    case 4:
      return [session("run", "Easy run", { detail: "30 min easy, relaxed.", durationMin: 30 })];
    case 3:
      return [
        session("run", "Easy + goal-pace strides", {
          detail: `25 min easy, then 4 x 100m at goal pace (${formatPaceSecPerKm(goalPace)}) with full recovery.`,
          durationMin: 25,
        }),
      ];
    case 2:
      return [session("rest", "Rest", { detail: "Full rest or a 15 min walk. Legs should feel bored, not tired." })];
    case 1:
      return [
        session("run", "Shakeout jog", {
          detail: "15-20 min very easy + 3 x 100m strides. Lay out race kit, check the weather, go to bed early.",
          durationMin: 18,
        }),
      ];
    default:
      return [session("run", "Easy run", { detail: "Easy effort.", durationMin: 30 })];
  }
}

function taperSession(daysToRace: number, goalPace: number, longRunKm: number): PlanSession[] {
  const thresholdPace = goalPace + 12;
  switch (daysToRace) {
    case 13:
      return [
        session("run", "Medium-long run", {
          detail: "Easy, conversational pace throughout — this is the last real endurance stimulus before the taper bites.",
          distanceKm: longRunKm,
          durationMin: Math.round((longRunKm * goalPace) / 60) + 8,
        }),
      ];
    case 12:
      return [session("rest", "Rest or cross-train", { detail: "Full rest, or 30-40 min easy spin on the bike." })];
    case 11:
      return [
        session("run", "Threshold, reduced volume", {
          detail: `2 x 10 min @ threshold pace (${formatPaceSecPerKm(thresholdPace)}), jog 2 min between reps.`,
          durationMin: 45,
        }),
      ];
    case 10:
      return [session("run", "Easy run", { detail: "40 min easy.", durationMin: 40 })];
    case 9:
      return [session("rest", "Rest", { detail: "Full rest day." })];
    case 8:
      return [
        session("run", "Easy + strides", {
          detail: "35 min easy, then 4 x 100m relaxed strides.",
          durationMin: 35,
        }),
      ];
    case 7:
      return [
        session("run", "Long run with goal-pace finish", {
          detail: `Easy pace for most of it, last 3km at goal pace (${formatPaceSecPerKm(goalPace)}) to rehearse race feel.`,
          distanceKm: Math.round(longRunKm * 0.75 * 10) / 10,
          durationMin: Math.round(((longRunKm * 0.75) * goalPace) / 60) + 6,
        }),
      ];
    default:
      return [session("run", "Easy run", { detail: "Easy effort.", durationMin: 35 })];
  }
}

interface WeeklyTemplateDay {
  offset: number; // days after the long-run weekday, 0-6
  build: (goalPace: number, longRunKm: number) => PlanSession[];
}

/** Generic repeating microcycle for horizons further than 2 weeks out (base/build/peak). */
function weeklyTemplate(phase: PlanPhase): WeeklyTemplateDay[] {
  const intensity = phase === "peak" ? "intervals" : phase === "build" ? "threshold" : "easy";
  return [
    {
      offset: 0,
      build: (goalPace, longRunKm) => {
        const km = phase === "peak" ? longRunKm : phase === "build" ? longRunKm * 0.85 : longRunKm * 0.7;
        const rounded = Math.round(km * 10) / 10;
        const withGoalPace = phase === "peak";
        return [
          session("run", withGoalPace ? "Long run + goal-pace segments" : "Long run", {
            detail: withGoalPace
              ? `Easy pace with 3 x 2km at goal pace (${formatPaceSecPerKm(goalPace)}), 2 min jog recovery between.`
              : "Steady, conversational pace throughout.",
            distanceKm: rounded,
            durationMin: Math.round((rounded * (goalPace + 75)) / 60),
          }),
        ];
      },
    },
    { offset: 1, build: () => [session("rest", "Rest or mobility", { detail: "Full rest, or 20 min mobility/core work." })] },
    {
      offset: 2,
      build: (goalPace) => {
        if (intensity === "intervals") {
          const p = goalPace - 12;
          return [session("run", "VO2max intervals", { detail: `6 x 1000m @ ${formatPaceSecPerKm(p)}, jog 2 min between reps.`, durationMin: 70 })];
        }
        if (intensity === "threshold") {
          const p = goalPace + 12;
          return [session("run", "Threshold intervals", { detail: `3 x 8 min @ ${formatPaceSecPerKm(p)}, jog 2 min between reps.`, durationMin: 55 })];
        }
        return [session("run", "Easy run + strides", { detail: "40 min easy, then 4 x 100m strides.", durationMin: 40 })];
      },
    },
    { offset: 3, build: () => [session("run", "Easy run", { detail: "40 min conversational pace.", durationMin: 40 })] },
    {
      offset: 4,
      build: () => [
        session("run", "Easy run", { detail: "35 min easy.", durationMin: 35 }),
        session("gym", "Strength — running-specific", { detail: "Core, hips, single-leg work. 25-30 min.", durationMin: 25 }),
      ],
    },
    { offset: 5, build: () => [session("rest", "Rest", { detail: "Full rest before tomorrow's medium run." })] },
    {
      offset: 6,
      build: (goalPace, longRunKm) => {
        const km = Math.round(longRunKm * 0.5 * 10) / 10;
        return [session("run", "Medium run", { detail: "Steady, moderate effort.", distanceKm: km, durationMin: Math.round((km * (goalPace + 60)) / 60) })];
      },
    },
  ];
}

/**
 * Generates the full day-by-day plan from `settings.planStartISO` through race day.
 * The final two weeks (taper + race-week) use a fixed countdown template; anything
 * earlier falls back to a repeating weekly microcycle so the generator still produces
 * something sensible if the race date is pushed further out.
 */
export function generatePlan(settings: PlanSettings): PlanDay[] {
  const days: PlanDay[] = [];
  const goalPace = goalPaceSecPerKm(settings.goalTimeMin);
  const longRunKm = 18; // reasonable pre-taper long-run distance for a half-marathon build

  const totalDays = Math.max(0, isoDiffDays(settings.planStartISO, settings.raceDateISO));
  for (let i = 0; i <= totalDays; i++) {
    const date = isoAddDays(settings.planStartISO, i);
    const daysToRace = isoDiffDays(date, settings.raceDateISO);
    const phase = phaseForDaysToRace(daysToRace);

    let sessions: PlanSession[];
    if (phase === "race-day") {
      sessions = [
        session("race", settings.raceName || "Race day", {
          detail: `Goal pace ${formatPaceSecPerKm(goalPace)} · target finish ${Math.floor(settings.goalTimeMin / 60)}:${String(
            Math.round(settings.goalTimeMin % 60),
          ).padStart(2, "0")}`,
          distanceKm: 21.0975,
          durationMin: settings.goalTimeMin,
        }),
      ];
    } else if (phase === "race-week") {
      sessions = raceWeekSession(daysToRace, goalPace);
    } else if (phase === "taper") {
      sessions = taperSession(daysToRace, goalPace, longRunKm);
    } else {
      const weekday = isoWeekday(date);
      const offset = (weekday - settings.longRunWeekday + 7) % 7;
      const template = weeklyTemplate(phase).find((t) => t.offset === offset);
      sessions = template ? template.build(goalPace, longRunKm) : [session("run", "Easy run", { durationMin: 35 })];
    }

    days.push({
      date,
      phase,
      status: "planned",
      sessions,
      longRun: sessions.some((s) => /long run/i.test(s.title)),
    });
  }
  return days;
}

const PHASE_LABEL: Record<PlanPhase, string> = {
  base: "Base",
  build: "Build",
  peak: "Peak",
  taper: "Taper",
  "race-week": "Race week",
  "race-day": "Race day",
};

export function phaseLabel(phase: PlanPhase): string {
  return PHASE_LABEL[phase];
}

export function setDayStatus(days: PlanDay[], date: string, status: DayStatus): PlanDay[] {
  return days.map((d) => (d.date === date ? { ...d, status } : d));
}

export function replaceDaySessions(days: PlanDay[], date: string, sessions: PlanSession[]): PlanDay[] {
  return days.map((d) => (d.date === date ? { ...d, sessions } : d));
}

export function toggleSessionDone(days: PlanDay[], date: string, sessionId: string): PlanDay[] {
  return days.map((d) => {
    if (d.date !== date) return d;
    const sessions = d.sessions.map((s) => (s.id === sessionId ? { ...s, done: !s.done } : s));
    const allDone = sessions.length > 0 && sessions.every((s) => s.done);
    return { ...d, sessions, status: allDone ? "done" : d.status === "done" ? "planned" : d.status };
  });
}

export type IllnessSeverity = "mild" | "full";

/**
 * Marks a day sick and eases the days that follow so the taper isn't blown up by
 * a single bad day: hard sessions get converted to easy running or rest, and the
 * long run gets trimmed rather than skipped outright. Days already marked done or
 * skipped by the user are left untouched. Race week is protected — illness that
 * close to race day only ever produces rest, never a "catch-up" workout.
 */
export function applySickDay(days: PlanDay[], date: string, severity: IllnessSeverity): PlanDay[] {
  const recoverySpanDays = severity === "full" ? 2 : 1;
  const idx = days.findIndex((d) => d.date === date);
  if (idx === -1) return days;

  return days.map((d, i) => {
    if (i === idx) {
      return {
        ...d,
        status: "sick",
        originalSessions: d.originalSessions ?? d.sessions,
        sessions: [
          session("rest", "Rest — recovering", {
            detail: "Marked sick. Full rest; wait for a fever-free day and easing symptoms before running again.",
          }),
        ],
        adjustedReason: "Marked sick",
      };
    }
    if (i > idx && i <= idx + recoverySpanDays && (d.status === "planned" || d.status === undefined)) {
      if (d.phase === "race-week" || d.phase === "race-day") {
        return {
          ...d,
          originalSessions: d.originalSessions ?? d.sessions,
          sessions: [
            session("rest", "Protected rest", {
              detail: "Kept easy to protect the taper after being sick — don't try to make up lost training this close to race day.",
            }),
          ],
          adjustedReason: "Eased after illness — taper protected",
        };
      }
      const eased = d.sessions.map((s) => {
        if (s.type === "run" && /interval|threshold|VO2max|goal-pace/i.test(`${s.title} ${s.detail ?? ""}`)) {
          return session("run", "Easy run (eased)", {
            detail: "Downgraded from a quality session — easy effort only while you finish recovering.",
            durationMin: s.durationMin ? Math.round(s.durationMin * 0.6) : 25,
          });
        }
        if (s.distanceKm && s.distanceKm > 10) {
          return { ...s, distanceKm: Math.round(s.distanceKm * 0.75 * 10) / 10, detail: `${s.detail ?? ""} Trimmed after illness.`.trim() };
        }
        return s;
      });
      return { ...d, originalSessions: d.originalSessions ?? d.sessions, sessions: eased, adjustedReason: "Eased after illness" };
    }
    return d;
  });
}

/** Undo an illness/skip adjustment for a single day, restoring the generated sessions. */
export function revertDayAdjustment(days: PlanDay[], date: string): PlanDay[] {
  return days.map((d) =>
    d.date === date && d.originalSessions
      ? { ...d, sessions: d.originalSessions, status: "planned", adjustedReason: undefined, originalSessions: undefined }
      : d,
  );
}
