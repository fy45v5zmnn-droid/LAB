"use client";

import { PROTOCOL, type LogMap } from "./store";
import { Panel } from "./ui";

const GROUPS = [
  { key: "matin", label: "Matin" },
  { key: "séance", label: "Séance" },
  { key: "soir", label: "Soir" },
] as const;

export function Protocol({
  date,
  log,
  onToggle,
}: {
  date: string;
  log: LogMap;
  onToggle: (date: string, id: string) => void;
}) {
  const ticked = new Set(log[date]?.protocol ?? []);
  const done = PROTOCOL.filter((p) => ticked.has(p.id)).length;
  const pct = Math.round((done / PROTOCOL.length) * 100);

  return (
    <Panel id="protocol" title="Protocole du jour" meta={`${done}/${PROTOCOL.length}`} delay={180}>
      <div className="px-5 py-4">
        {/* Completion bar — the one number that matters at a glance. */}
        <div className="mb-5 flex items-center gap-3">
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/6">
            <span
              className="block h-full rounded-full bg-(--lab-signal)"
              style={{ width: `${pct}%`, transition: "width .5s cubic-bezier(.22,.9,.32,1)" }}
            />
          </span>
          <span className="lab-num text-[13px] font-semibold text-(--lab-signal)">{pct}%</span>
        </div>

        <div className="flex flex-col gap-5">
          {GROUPS.map(({ key, label }) => {
            const items = PROTOCOL.filter((p) => p.group === key);
            return (
              <div key={key}>
                <div className="lab-mono mb-2.5 text-[9px] uppercase tracking-[0.16em] text-(--lab-faint)">
                  {label}
                </div>
                <ul className="flex flex-col gap-2.5">
                  {items.map((item) => {
                    const on = ticked.has(item.id);
                    const inputId = `protocol-${date}-${item.id}`;
                    return (
                      <li key={item.id}>
                        <label
                          htmlFor={inputId}
                          className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/3"
                        >
                          <input
                            id={inputId}
                            type="checkbox"
                            className="lab-check mt-0.5"
                            checked={on}
                            onChange={() => onToggle(date, item.id)}
                          />
                          <span className="min-w-0">
                            <span
                              className={`block text-[13px] leading-snug transition-colors ${
                                on ? "text-(--lab-faint) line-through" : "text-(--lab-text)"
                              }`}
                            >
                              {item.label}
                            </span>
                            <span className="lab-mono mt-0.5 block text-[10px] leading-relaxed text-(--lab-muted)">
                              {item.detail}
                            </span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}
