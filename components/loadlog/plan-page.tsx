"use client";

import { useEffect, useMemo, useState } from "react";
import {
  weeks,
  flatDays,
  colorHex,
  icons,
  phaseColor,
  type DayPlan,
  type Week,
} from "@/lib/loadlog/data";
import { adaptSession, isAdaptOverridden, type AdaptedSession, type AdaptWindow } from "@/lib/loadlog/engine";
import { AdaptBanner } from "./adapt-banner";

function ringGradient(sessions: AdaptedSession[], dur: number): string {
  const counts: Record<string, number> = {};
  sessions.forEach((s) => (counts[s.type] = (counts[s.type] || 0) + 1));
  const types = Object.keys(counts);
  const fillPct = Math.max(22, Math.min(100, Math.round((dur / 210) * 100)));
  const stops: string[] = [];
  let acc = 0;
  const each = fillPct / types.length;
  types.forEach((t) => {
    stops.push(`${colorHex[t as keyof typeof colorHex]} ${acc}% ${acc + each}%`);
    acc += each;
  });
  stops.push(`#1a212c ${acc}% 100%`);
  return `conic-gradient(${stops.join(",")})`;
}
function iconsFor(sessions: AdaptedSession[]): string {
  return [...new Set(sessions.map((s) => s.type))].map((t) => icons[t as keyof typeof icons]).join(" ");
}

function TraceSvg({ week }: { week: Week }) {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    // Reset then re-draw next frame — the stroke-draw animation this is for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDrawn(false);
    const r1 = requestAnimationFrame(() => {
      const r2 = requestAnimationFrame(() => setDrawn(true));
      return () => cancelAnimationFrame(r2);
    });
    return () => cancelAnimationFrame(r1);
  }, [week]);

  const days = week.days;
  const max = Math.max(...days.map((d) => d.dur));
  const w = 100, h = 56, pad = 6;
  const pts = days.map((d, i) => {
    const x = pad + (i * (w - 2 * pad)) / (days.length - 1);
    const y = h - pad - (d.dur / max) * (h - 2 * pad);
    return [x, y] as const;
  });
  const path = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const area = path + ` L${pts[pts.length - 1][0]},${h} L${pts[0][0]},${h} Z`;

  return (
    <div className="mb-4.5 rounded-2xl border border-(--ll-line) bg-(--ll-panel) p-4 pb-2">
      <div className="ll-mono mb-2 text-[10.5px] uppercase tracking-wide text-(--ll-muted)">Charge du jour (relative, semaine)</div>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: "100%", height: 70, overflow: "visible" }}>
        <defs>
          <linearGradient id="ll-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5cc8ff" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#5cc8ff" stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#ll-fade)" opacity={drawn ? 1 : 0} style={{ transition: "opacity 1s ease .6s" }} />
        <path
          d={path}
          fill="none"
          stroke="#5cc8ff"
          strokeWidth={1.3}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={340}
          strokeDashoffset={drawn ? 0 : 340}
          style={{ transition: "stroke-dashoffset 1.3s cubic-bezier(.22,.9,.32,1)" }}
        />
        {pts.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={1.7} fill={days[i].today ? "#ff6a6a" : "#5cc8ff"} />
        ))}
      </svg>
      <div className="ll-mono flex justify-between px-1 pb-1 pt-0.5 text-[10px] tracking-wide text-(--ll-faint)">
        {days.map((d, i) => (
          <span key={i}>{d.d.slice(0, 3)}</span>
        ))}
      </div>
    </div>
  );
}

function SessionRow({ s, level }: { s: AdaptedSession; level: AdaptWindow["level"] }) {
  const [stepsOpen, setStepsOpen] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);
  const nameColor =
    s.type === "run" ? "text-(--ll-run)" : s.type === "bike" ? "text-(--ll-bike)" : s.type === "gym" ? "text-(--ll-gym)" :
    s.type === "race" ? "text-(--ll-race)" : "text-(--ll-faint)";

  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className={`text-sm font-bold ${nameColor}`}>{s.name}</span>
      <span className="ll-mono text-[11.5px] text-(--ll-muted)">{s.meta}</span>
      {s.fixed && (
        <span className="ll-mono rounded-md bg-(--ll-race) px-1.5 py-0.5 text-[9.5px] font-bold text-[#1a0508]">CORRIGÉ</span>
      )}
      {s.adapted && (
        <>
          <span
            className="ll-mono rounded-md px-1.5 py-0.5 text-[9.5px] font-bold"
            style={{ background: level === "high" ? "var(--ll-race)" : "var(--ll-gym)", color: level === "high" ? "#2a0508" : "#241800" }}
          >
            🔧 Ajusté
          </span>
          <button onClick={() => setWhyOpen((o) => !o)} className="ll-mono text-[10px] text-(--ll-faint) underline decoration-1 underline-offset-2 hover:text-(--ll-signal)">
            pourquoi ?
          </button>
        </>
      )}
      {s.detail && <span className="ll-mono w-full text-[11px] italic text-(--ll-muted)">{s.detail}</span>}
      {s.adapted && whyOpen && (
        <div className="mt-1.5 w-full rounded-lg border border-(--ll-line) bg-(--ll-panel-2) p-2.5">
          <div className="text-[11.5px] leading-relaxed text-(--ll-muted)">{s.reason}</div>
        </div>
      )}
      {s.actual && (
        <div className="mt-1 flex w-full items-center gap-1.5 rounded-lg border border-[#1c3a29] bg-[#0e1f17] px-2.5 py-1.5 text-[11px]">
          <span className="ll-mono text-(--ll-run)">{s.actual}</span>
        </div>
      )}
      {s.steps && (
        <>
          <button onClick={() => setStepsOpen((o) => !o)} className="ll-mono w-full text-left text-[10px] text-(--ll-faint) hover:text-(--ll-signal)">
            {stepsOpen ? "▾" : "▸"} détails séance
          </button>
          {stepsOpen && (
            <div className="w-full rounded-lg border border-(--ll-line) bg-(--ll-panel-2) p-2.5">
              {s.steps.map((st, i) => (
                <div key={i} className="relative pl-2.5 text-[11.5px] leading-[1.7] text-(--ll-muted) before:absolute before:left-0 before:text-(--ll-faint) before:content-['–']">
                  {st}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function DayCard({ day, index, sessions, level }: { day: DayPlan; index: number; sessions: AdaptedSession[]; level: AdaptWindow["level"] }) {
  return (
    <div
      className="ll-motion-safe relative flex items-center gap-3.5 overflow-hidden rounded-2xl border p-3.5 opacity-0"
      style={{
        borderColor: day.today ? "#3a2029" : "var(--ll-line)",
        background: day.today ? "linear-gradient(135deg, #1a1013, var(--ll-panel) 60%)" : "var(--ll-panel)",
        animation: `ll-day-in .5s cubic-bezier(.22,.9,.32,1) forwards`,
        animationDelay: `${index * 45}ms`,
      }}
    >
      {day.today && (
        <span className="ll-mono absolute right-3 top-2.5 text-[9px] font-bold tracking-[.12em] text-(--ll-race)">AUJOURD&apos;HUI</span>
      )}
      <div className="relative flex h-[58px] w-[58px] flex-shrink-0 items-center justify-center rounded-full" style={{ background: ringGradient(sessions, day.dur) }}>
        <div className="absolute inset-[5px] rounded-full bg-(--ll-panel)" />
        <div className="relative z-10 flex gap-0.5 text-lg">{iconsFor(sessions)}</div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="ll-mono mb-1 text-[10.5px] uppercase tracking-wide text-(--ll-muted)">{day.d}</div>
        <div className="flex flex-col gap-1.5">
          {sessions.map((s, si) => (
            <SessionRow key={si} s={s} level={level} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function PlanPage({ sig, onDismiss }: { sig: AdaptWindow; onDismiss: () => void }) {
  const [weekId, setWeekId] = useState(1);
  const week = weeks.find((w) => w.id === weekId)!;
  const applyAdapt = sig.level !== "low" && !isAdaptOverridden();

  const daysWithAdapt = useMemo(() => {
    return week.days.map((day) => {
      const gi = flatDays.findIndex((f) => f.week.id === week.id && f.day === day);
      const inWindow = applyAdapt && gi >= sig.from && gi <= sig.to;
      const sessions = inWindow ? day.sessions.map((s) => adaptSession(s, sig.level)) : day.sessions;
      return { day, sessions };
    });
  }, [week, applyAdapt, sig]);

  const totalMin = week.days.reduce((s, d) => s + d.dur, 0);
  const totalHours = (totalMin / 60).toFixed(1);
  const qualityCount = week.days.flatMap((d) => d.sessions).filter((s) => s.detail).length;
  const sessionsCount = week.days.flatMap((d) => d.sessions).filter((s) => s.type !== "rest").length;

  const maxH = Math.max(...weeks.map((w) => w.days.reduce((s, d) => s + d.dur, 0) / 60));

  return (
    <section>
      <div className="mb-6">
        <div className="ll-mono mb-2 text-[10.5px] uppercase tracking-wide text-(--ll-signal)">17 août → 25 oct</div>
        <h2 className="ll-display text-[clamp(26px,5vw,38px)] uppercase leading-none tracking-tight">Plan d&apos;entraînement</h2>
        <p className="mt-2 max-w-[58ch] text-[13.5px] leading-relaxed text-(--ll-muted)">
          10 semaines construites vers le Semi de Lausanne. Les séances peuvent s&apos;ajuster automatiquement selon ton feedback du jour.
        </p>
      </div>

      <AdaptBanner sig={sig} onDismiss={onDismiss} />

      <div className="mb-5 rounded-2xl border border-(--ll-line) bg-(--ll-panel) p-4">
        <div className="ll-mono mb-3 text-[10.5px] uppercase tracking-wide text-(--ll-muted)">Charge hebdo · vue du plan complet</div>
        <div className="flex h-[74px] items-end gap-1.5">
          {weeks.map((w) => {
            const h = w.days.reduce((s, d) => s + d.dur, 0) / 60;
            const pct = Math.max(6, Math.round((h / maxH) * 100));
            const touched =
              applyAdapt &&
              w.days.some((d) => {
                const gi = flatDays.findIndex((f) => f.week.id === w.id && f.day === d);
                return gi >= sig.from && gi <= sig.to;
              });
            return <PlanBar key={w.id} week={w} pct={pct} selected={w.id === weekId} touched={touched} onClick={() => setWeekId(w.id)} />;
          })}
        </div>
        <div className="mt-1.5 flex gap-1.5">
          {weeks.map((w) => (
            <span key={w.id} className="ll-mono flex-1 text-center text-[8.5px] text-(--ll-faint)">
              {w.id}
            </span>
          ))}
        </div>
        <div className="mt-3.5 flex flex-wrap gap-3">
          <Legend color="var(--ll-run)" label="Construction" />
          <Legend color="var(--ll-bike)" label="Récup" />
          <Legend color="#ff8fa8" label="Pic spécifique" />
          <Legend color="var(--ll-rec-mid)" label="Affûtage" />
          <Legend color="var(--ll-race)" label="Course" />
        </div>
      </div>

      <div className="mb-4.5">
        <select
          value={weekId}
          onChange={(e) => setWeekId(parseInt(e.target.value))}
          className="ll-mono w-full appearance-none rounded-[13px] border border-(--ll-line) bg-(--ll-panel) px-4 py-3.5 text-[13px] font-semibold text-(--ll-text) outline-none focus:border-(--ll-signal)"
        >
          {weeks.map((w) => (
            <option key={w.id} value={w.id}>
              Semaine {w.id} · {w.label} — {w.phase}
            </option>
          ))}
        </select>
      </div>

      <span
        className="ll-mono mb-3.5 inline-block rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide"
        style={{ color: phaseColor[week.phaseClass], borderColor: phaseColor[week.phaseClass] + "55", background: phaseColor[week.phaseClass] + "1a" }}
      >
        {week.phase} · {week.label}
      </span>

      {week.id === 1 && (
        <div className="mb-4.5 flex items-center gap-2.5 rounded-xl border border-[#3a1b22] border-l-[3px] bg-linear-to-r from-[#1a1010] to-(--ll-panel) px-3.5 py-3 text-sm">
          ✅ <div><b className="text-(--ll-race)">Lundi corrigé</b> — footing passé de <span className="ll-mono">0:30:00</span> à <span className="ll-mono">1:00:00</span>.</div>
        </div>
      )}

      <div className="mb-5.5 flex gap-2.5">
        <SumCard value={`${totalHours}h`} label="Charge totale" color="var(--ll-run)" />
        <SumCard value={String(qualityCount)} label="séances qualité" color="var(--ll-bike)" />
        <SumCard value={String(sessionsCount)} label="séances totales" color="var(--ll-gym)" />
      </div>

      <TraceSvg week={week} />

      <div className="flex flex-col gap-2.5">
        {daysWithAdapt.map(({ day, sessions }, i) => (
          <DayCard key={`${week.id}-${i}`} day={day} index={i} sessions={sessions} level={sig.level} />
        ))}
      </div>
    </section>
  );
}

function PlanBar({ week, pct, selected, touched, onClick }: { week: Week; pct: number; selected: boolean; touched: boolean; onClick: () => void }) {
  const [h, setH] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setH(pct), 30 + week.id * 35);
    return () => clearTimeout(t);
  }, [pct, week.id]);
  return (
    <button onClick={onClick} className="relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end">
      <div
        className="w-full rounded-t"
        style={{
          height: `${h}%`,
          minHeight: 3,
          background: phaseColor[week.phaseClass],
          outline: selected ? "2px solid var(--ll-text)" : "none",
          outlineOffset: 2,
          transition: "height .9s cubic-bezier(.22,.9,.32,1)",
        }}
      />
      {touched && (
        <span className="absolute -top-1.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-(--ll-gym) shadow-[0_0_6px_var(--ll-gym)]" />
      )}
    </button>
  );
}
function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="ll-mono flex items-center gap-1.5 text-[10px] text-(--ll-muted)">
      <span className="h-2 w-2 rounded-[2px]" style={{ background: color }} />
      {label}
    </div>
  );
}
function SumCard({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div className="flex-1 rounded-[14px] border border-(--ll-line) bg-(--ll-panel) p-3.5 text-left">
      <div className="ll-display text-[23px] font-bold" style={{ color }}>{value}</div>
      <div className="ll-mono mt-1 text-[10.5px] uppercase tracking-wide text-(--ll-muted)">{label}</div>
    </div>
  );
}
