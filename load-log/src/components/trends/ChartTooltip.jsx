/** Shared glass tooltip so every chart in the app reads the same. */
export function ChartTooltip({ active, payload, label, formatter, labelFormatter, unit }) {
  if (!active || !payload || payload.length === 0) return null;

  const heading = labelFormatter ? labelFormatter(label, payload) : label;

  return (
    <div className="glass glass-sm pointer-events-none px-3 py-2 shadow-lg">
      {heading && (
        <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          {heading}
        </div>
      )}
      <ul className="flex flex-col gap-0.5">
        {payload.map((p, i) => {
          const [value, name] = formatter
            ? formatter(p.value, p.name, p)
            : [p.value, p.name];
          return (
            <li key={i} className="flex items-center gap-2 text-sm">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ background: p.color || p.stroke || p.fill }}
              />
              <span className="font-semibold tnum text-ink">
                {value}
                {unit ? ` ${unit}` : ""}
              </span>
              {name && <span className="text-ink-muted">{name}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
