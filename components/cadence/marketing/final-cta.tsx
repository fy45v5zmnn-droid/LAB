import Link from "next/link";
import { Reveal } from "@/components/cadence/reveal";

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24">
      <Reveal>
        <div className="cad-glass relative overflow-hidden rounded-3xl px-8 py-16 text-center md:py-20">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{ background: "radial-gradient(circle at 50% 0%, var(--cad-accent-dim), transparent 60%)" }}
          />
          <h2 className="relative text-balance text-3xl font-semibold tracking-tight md:text-4xl">
            Your next session already knows how you slept.
          </h2>
          <div className="relative mt-8">
            <Link
              href="/cadence/app"
              className="inline-flex items-center rounded-full bg-(--cad-accent) px-7 py-3.5 text-sm font-semibold text-(--cad-ink) shadow-[0_0_40px_-8px_var(--cad-accent-glow)] transition hover:brightness-110 active:scale-[0.98]"
            >
              Open dashboard
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
