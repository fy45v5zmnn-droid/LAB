"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  dayIndexFor,
  dayTss,
  flatDays,
  phaseTone,
  phaseToneColor,
  phaseToneLabel,
  shortDate,
  weekRange,
  weeks,
  type PhaseTone,
  type PlanDay,
  type PlanWeek,
} from "@/lib/loadlog/plan";
import { adaptSession, isAdaptOverridden, type AdaptedSession, type AdaptWindow } from "@/lib/loadlog/engine";
import { AdaptBanner } from "./adapt-banner";
import { SessionRow } from "./session-row";
import { Chip, Glass, PageHead, SectionHead, Stat } from "./ui";
import { useToday } from "./use-today";

/* ------------------------------------------------------------------
   Daily load trace for the selected week
   ------------------------------------------------------------------ */

function WeekTrace({ week, todayIso }: { week: PlanWeek; todayIso: string }) {
  const [drawn, setDrawn] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    // Reset then re-draw next frame — the stroke-draw animation this is for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDrawn(false);
    const r1 = requestAnimationFrame(() => requestAnimationFrame(() => setDrawn(true)));
    return () => cancelAnimationFrame(r1);
  }, [week]);

  const days = week.days;
  const values = days.map(dayTss);
  const max = Math.max(...values, 1);
  const W = 100, H = 44, padX = 4, padY = 5;
  const pts = days.map((_, i) => {
    const x = days.length === 1 ? W / 2 : padX + (i * (W - 2 * padX)) / (days.length - 1);
    const y = H - padY - (values[i] / max) * (H - 2 * padY);
    return [x, y] as const;
  });
  const line = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(2) + "," + p[1].toFixed(2)).join(" ");
  const area = `${line} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`;
  const active = hover;

  return (
    <Glass className="p-4" radius="md">
      <div className="mb-3 flex items-baseline justify-between">
        <span className="ll-mono text-[9.5px] uppercase tracking-[0.14em] text-(--ll-faint)">Charge quotidienne · TSS</span>
        <span className="ll-mono text-[10px] text-(--ll-muted)">
          {active != null ? `${days[active].dow} · ${values[active]} TSS` : `pic ${max} TSS`}
        </span>
      </div>

      <div className="relative" onMouseLeave={() => setHover(null)}>
        {/* Revealed by wiping the container rather than a stroke dash — with
            `non-scaling-stroke` a dash pattern is measured in screen px and
            would break the line into gaps on this stretched viewBox. */}
        <div
          style={{
            clipPath: drawn ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
            transition: "clip-path 1.2s cubic-bezier(.22,.9,.32,1)",
          }}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: "100%", height: 76, overflow: "visible" }}>
            <defs>
              <linearGradient id="ll-trace-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5cc8ff" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#5cc8ff" stopOpacity={0} />
              </linearGradient>
            </defs>

            {/* hairline baseline */}
            <line x1={0} y1={H - padY} x2={W} y2={H - padY} stroke="rgba(255,255,255,0.07)" strokeWidth={0.4} />

            <path d={area} fill="url(#ll-trace-fill)" />
            <path
              d={line}
              fill="none"
              stroke="#5cc8ff"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>

          {/* Markers live in HTML, not SVG: preserveAspectRatio="none" would
              squash <circle> into ellipses. */}
          <div className="pointer-events-none absolute inset-0">
            {pts.map((p, i) => {
              const isToday = days[i].date === todayIso;
              const big = active === i || isToday;
              const size = big ? 9 : 5;
              return (
                <span
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    left: `${(p[0] / W) * 100}%`,
                    top: `${(p[1] / H) * 100}%`,
                    width: size,
                    height: size,
                    marginLeft: -size / 2,
                    marginTop: -size / 2,
                    background: "#5cc8ff",
                    boxShadow: big ? "0 0 0 2px #07080b" : "none",
                    transition: "width .15s ease, height .15s ease, margin .15s ease",
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* hover targets */}
        <div className="absolute inset-0 flex">
          {days.map((d, i) => (
            <button
              key={i}
              className="flex-1"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              aria-label={`${d.dow} ${shortDate(d.date)} · ${values[i]} TSS`}
            />
          ))}
        </div>
      </div>

      <div className="mt-1 flex">
        {days.map((d, i) => (
          <span
            key={i}
            className={`ll-mono flex-1 text-center text-[9px] ${
              d.date === todayIso ? "text-(--ll-signal)" : active === i ? "text-(--ll-text-dim)" : "text-(--ll-faint)"
            }`}
          >
            {d.dow}
          </span>
        ))}
      </div>
    </Glass>
  );
}

/* ------------------------------------------------------------------
   Whole-block overview
   ------------------------------------------------------------------ */

function BlockOverview({
  selected,
  onSelect,
  touchedIds,
}: {
  selected: string;
  onSelect: (id: string) => void;
  touchedIds: Set<string>;
}) {
  const maxTss = Math.max(...weeks.map((w) => w.targets.tss));
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => requestAnimationFrame(() => setGrown(true)));
    return () => cancelAnimationFrame(t);
  }, []);

  const tones = [...new Set(weeks.map(phaseTone))];

  return (
    <Glass className="p-4" radius="md">
      <div className="mb-3 flex items-baseline justify-between">
        <span className="ll-mono text-[9.5px] uppercase tracking-[0.14em] text-(--ll-faint)">Charge par bloc · TSS</span>
        <span className="ll-mono text-[10px] text-(--ll-muted)">{weeks.length} blocs</span>
      </div>

      <div className="flex h-[78px] items-end gap-1.5">
        {weeks.map((w) => {
          const tone = phaseToneColor[phaseTone(w)];
          const pct = Math.max(7, Math.round((w.targets.tss / maxTss) * 100));
          const on = w.id === selected;
          return (
            <button
              key={w.id}
              onClick={() => onSelect(w.id)}
              title={`${w.label} · ${w.targets.tss} TSS`}
              className="group relative flex h-full flex-1 flex-col justify-end"
              aria-pressed={on}
            >
              <span
                className="w-full rounded-[3px]"
                style={{
                  height: grown ? `${pct}%` : "3%",
                  minHeight: 3,
                  background: on ? tone : `${tone}66`,
                  boxShadow: on ? `0 0 14px ${tone}55` : "none",
                  transition: "height .9s cubic-bezier(.22,.9,.32,1), background .2s, box-shadow .2s",
                }}
              />
              {touchedIds.has(w.id) && (
                <span className="absolute -top-2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-(--ll-warn)" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-1.5 flex gap-1.5">
        {weeks.map((w) => (
          <span
            key={w.id}
            className={`ll-mono flex-1 text-center text-[9px] ${w.id === selected ? "text-(--ll-text)" : "text-(--ll-faint)"}`}
          >
            {w.id}
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-3.5 gap-y-2 border-t border-(--ll-line-soft) pt-3.5">
        {tones.map((t: PhaseTone) => (
          <span key={t} className="ll-mono flex items-center gap-1.5 text-[9.5px] text-(--ll-muted)">
            <i className="h-2 w-2 rounded-[2px]" style={{ background: phaseToneColor[t] }} />
            {phaseToneLabel[t]}
          </span>
        ))}
      </div>
    </Glass>
  );
}

/* ------------------------------------------------------------------
   Day card
   ------------------------------------------------------------------ */

function DayCard({
  day,
  sessions,
  index,
  isToday,
}: {
  day: PlanDay;
  sessions: AdaptedSession[];
  index: number;
  isToday: boolean;
}) {
  const tss = sessions.reduce((n, s) => n + (s.tss || 0), 0);
  const km = sessions.reduce((n, s) => n + (s.km || 0), 0);

  return (
    <div
      className="ll-motion-safe ll-glass overflow-hidden p-4 opacity-0"
      style={{
        borderRadius: "var(--ll-r-md)",
        borderColor: isToday ? "var(--ll-signal-line)" : undefined,
        animation: "ll-day-in .5s cubic-bezier(.22,.9,.32,1) forwards",
        animationDelay: `${index * 40}ms`,
      }}
    >
      <div className="mb-3.5 flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <span className="ll-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-(--ll-text-dim)">
            {day.dow}
          </span>
          <span className="ll-mono text-[11px] text-(--ll-faint)">{shortDate(day.date)}</span>
          {isToday && <Chip tone="var(--ll-signal)">Aujourd&apos;hui</Chip>}
        </div>
        <div className="ll-mono flex gap-2.5 text-[10px] text-(--ll-muted)">
          {km > 0 && <span>{km} km</span>}
          {tss > 0 ? <span>{tss} TSS</span> : <span>repos</span>}
        </div>
      </div>

      <div className="flex flex-col gap-3.5">
        {sessions.map((s, i) => (
          <SessionRow key={i} s={s} />
        ))}
      </div>

      {day.note && (
        <div
          className="mt-3.5 rounded-[var(--ll-r-sm)] px-3 py-2 text-[11.5px] leading-relaxed"
          style={{ background: "var(--ll-signal-soft)", border: "1px solid var(--ll-signal-line)", color: "var(--ll-text-dim)" }}
        >
          {day.note}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------
   Page
   ------------------------------------------------------------------ */

export function PlanPage({ sig, onDismiss }: { sig: AdaptWindow; onDismiss: () => void }) {
  const todayIso = useToday();
  const todayIdx = dayIndexFor(todayIso);
  const currentWeekId = flatDays[todayIdx].week.id;

  const [weekId, setWeekId] = useState(currentWeekId);
  const week = weeks.find((w) => w.id === weekId) ?? weeks[0];
  const applyAdapt = sig.level !== "low" && !isAdaptOverridden();

  // Keep the chip strip scrolled to the selected block.
  const stripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    stripRef.current?.querySelector<HTMLElement>('[data-on="1"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [weekId]);

  const daysWithAdapt = useMemo(
    () =>
      week.days.map((day) => {
        const gi = flatDays.findIndex((f) => f.day === day);
        const inWindow = applyAdapt && gi >= sig.from && gi <= sig.to;
        return { day, sessions: inWindow ? day.sessions.map((s) => adaptSession(s, sig.level)) : day.sessions };
      }),
    [week, applyAdapt, sig],
  );

  const touchedIds = useMemo(() => {
    const ids = new Set<string>();
    if (!applyAdapt) return ids;
    for (let i = sig.from; i <= sig.to && i < flatDays.length; i++) ids.add(flatDays[i].week.id);
    return ids;
  }, [applyAdapt, sig]);

  const tone = phaseToneColor[phaseTone(week)];
  const t = week.targets;

  return (
    <section>
      <PageHead
        eyebrow={`${shortDate(flatDays[0].day.date)} → ${shortDate(flatDays[flatDays.length - 1].day.date)}`}
        title="Plan d'entraînement"
        lead="Neuf semaines vers le Semi de Lausanne, plus la transition. Les séances s'allègent d'elles-mêmes quand ton ressenti décroche."
      />

      <AdaptBanner sig={sig} onDismiss={onDismiss} />

      <div className="mb-5">
        <BlockOverview selected={weekId} onSelect={setWeekId} touchedIds={touchedIds} />
      </div>

      {/* Block selector */}
      <div ref={stripRef} className="ll-scroll -mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
        {weeks.map((w) => {
          const on = w.id === weekId;
          const c = phaseToneColor[phaseTone(w)];
          return (
            <button
              key={w.id}
              data-on={on ? "1" : "0"}
              onClick={() => setWeekId(w.id)}
              className="ll-mono flex-shrink-0 rounded-full border px-3.5 py-2 text-[11px] font-semibold transition"
              style={{
                color: on ? "var(--ll-text)" : "var(--ll-muted)",
                borderColor: on ? `${c}88` : "var(--ll-line)",
                background: on ? `${c}1f` : "transparent",
              }}
            >
              {w.id}
              {w.id === currentWeekId && <span className="ml-1.5 inline-block h-1 w-1 rounded-full bg-(--ll-signal) align-middle" />}
            </button>
          );
        })}
      </div>

      {/* Selected block */}
      <Glass className="mb-5 p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Chip tone={tone}>{week.phase}</Chip>
          <span className="ll-mono text-[10.5px] text-(--ll-faint)">{weekRange(week)}</span>
        </div>
        <h3 className="text-[15px] font-semibold leading-snug tracking-tight">{week.label}</h3>
        <p className="mt-2 max-w-[54ch] text-[13px] leading-relaxed text-(--ll-muted)">{week.focus}</p>

        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-(--ll-line-soft) pt-5 sm:grid-cols-4">
          <Stat value={t.runKm} unit="km" label="Course" tone="var(--ll-run)" />
          <Stat value={t.bikeKm} unit="km" label="Vélo" tone="var(--ll-bike)" />
          <Stat value={t.tss} label="TSS" />
          <Stat value={t.hours} unit="h" label="Volume" />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-(--ll-line-soft) pt-3.5">
          <span className="ll-mono text-[10px] uppercase tracking-[0.14em] text-(--ll-faint)">CTL en fin de bloc</span>
          <span className="ll-mono text-[12px] text-(--ll-text-dim)">
            {t.ctlEnd}
            {t.tsbRaceDay !== undefined && <span className="text-(--ll-signal)"> · TSB jour J {t.tsbRaceDay}</span>}
          </span>
        </div>
      </Glass>

      <div className="mb-5">
        <WeekTrace week={week} todayIso={todayIso} />
      </div>

      <SectionHead title="Jour par jour" note={`${week.days.length} jours`} />
      <div className="flex flex-col gap-2.5">
        {daysWithAdapt.map(({ day, sessions }, i) => (
          <DayCard key={day.date} day={day} sessions={sessions} index={i} isToday={day.date === todayIso} />
        ))}
      </div>
    </section>
  );
}
