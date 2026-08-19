const PATHS = {
  home: "M3 10.5 12 3l9 7.5M5.5 9.5V20a1 1 0 0 0 1 1H10v-6h4v6h3.5a1 1 0 0 0 1-1V9.5",
  calendar: "M3 9h18M8 3v4M16 3v4M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
  trend: "M3 17l6-6 4 4 8-8M21 7v5h-5",
  plus: "M12 5v14M5 12h14",
  x: "M18 6 6 18M6 6l12 12",
  moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8",
  heart: "M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 1 0-7.8 7.8L12 22l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
  pulse: "M22 12h-4l-3 9L9 3l-3 9H2",
  run: "M13 4a1.8 1.8 0 1 0 0-.001M9 21l2.5-5.5L9 13l1-5 4 2 3 1M7 9l3-1M10 13l-3 3",
  bike: "M5.5 17.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM18.5 17.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM15 17.5 12 6l-3 1M12 6h3.5M8 10h6l4.5 7.5",
  check: "M20 6 9 17l-5-5",
  chevronRight: "M9 18l6-6-6-6",
  chevronLeft: "M15 18l-6-6 6-6",
  refresh: "M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16",
  link: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.8 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
  info: "M12 16v-4M12 8h.01",
  edit: "M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5Z",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
  bed: "M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 14h18M7 10V7h5v3",
  flame: "M12 22a7 7 0 0 0 7-7c0-4-3-6-3-6s.5 3-2 4c0 0 .5-4-3-7 0 0 .5 5-2 7-1.5 1.2-2 2.6-2 4a7 7 0 0 0 5 5Z",
  alert: "M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
};

const CIRCLES = {
  info: [{ cx: 12, cy: 12, r: 10 }],
  run: [{ cx: 13, cy: 4, r: 1.6 }],
};

export function Icon({ name, className = "size-4", strokeWidth = 2 }) {
  const d = PATHS[name];
  if (!d) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {(CIRCLES[name] || []).map((c, i) => (
        <circle key={i} cx={c.cx} cy={c.cy} r={c.r} />
      ))}
      <path d={d} />
    </svg>
  );
}
