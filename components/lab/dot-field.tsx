"use client";

import { useEffect, useRef } from "react";

/**
 * The lab's background: a grid of dots that responds to the pointer.
 *
 * Drawn on a canvas rather than as DOM nodes — a 40px grid over a large
 * viewport is a few thousand points, and that many elements would cost
 * far more in layout than the whole rest of the page.
 *
 * Two things react to the cursor: dots inside the radius brighten and
 * grow, and they lean very slightly toward it. The lean is what keeps
 * it from reading as a plain spotlight.
 */
export function DotField({
  spacing = 34,
  radius = 190,
  className = "",
}: {
  spacing?: number;
  radius?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    // Pointer position, and the eased position actually drawn — easing keeps
    // the field from snapping when the cursor jumps.
    let px = -9999;
    let py = -9999;
    let ex = -9999;
    let ey = -9999;
    let raf = 0;
    let running = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const r2 = radius * radius;

      for (let y = spacing / 2; y < height; y += spacing) {
        for (let x = spacing / 2; x < width; x += spacing) {
          const dx = x - ex;
          const dy = y - ey;
          const d2 = dx * dx + dy * dy;

          let alpha = 0.05;
          let size = 1;
          let ox = 0;
          let oy = 0;

          if (d2 < r2) {
            // 0 at the edge of the radius, 1 at the cursor.
            const t = 1 - Math.sqrt(d2) / radius;
            const e = t * t;
            alpha = 0.05 + e * 0.5;
            size = 1 + e * 1.9;
            // Lean toward the cursor, capped so the grid never visibly tears.
            const pull = e * 5;
            const d = Math.sqrt(d2) || 1;
            ox = (-dx / d) * pull;
            oy = (-dy / d) * pull;
          }

          ctx.beginPath();
          ctx.arc(x + ox, y + oy, size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(160, 200, 230, ${alpha})`;
          ctx.fill();
        }
      }
    };

    const tick = () => {
      ex += (px - ex) * 0.14;
      ey += (py - ey) * 0.14;
      draw();
      // Keep animating only while the eased position is still catching up.
      if (Math.abs(px - ex) > 0.4 || Math.abs(py - ey) > 0.4) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const wake = () => {
      if (reduced) return;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      px = e.clientX - rect.left;
      py = e.clientY - rect.top;
      wake();
    };
    const onLeave = () => {
      px = -9999;
      py = -9999;
      wake();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [spacing, radius]);

  return (
    <div className={`pointer-events-none fixed inset-0 z-0 ${className}`} aria-hidden>
      <canvas ref={ref} className="h-full w-full" />
      {/* Soft instrument glow over the grid, so the field has depth. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60rem 42rem at 14% -8%, rgba(74,222,155,0.10), transparent 60%)," +
            "radial-gradient(52rem 40rem at 92% 4%, rgba(144,133,233,0.10), transparent 58%)," +
            "radial-gradient(64rem 46rem at 50% 108%, rgba(56,140,200,0.10), transparent 62%)",
        }}
      />
    </div>
  );
}
