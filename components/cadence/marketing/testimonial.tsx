import { Reveal } from "@/components/cadence/reveal";

export function Testimonial() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-20 text-center md:py-28">
      <Reveal>
        <p className="text-balance text-2xl font-medium leading-snug tracking-tight md:text-3xl">
          &ldquo;I stopped guessing whether a long run would set me back. The recovery score
          usually knows before I do.&rdquo;
        </p>
        <div className="mt-6 text-sm text-(--cad-muted)">
          Priya Osei <span className="text-(--cad-faint)">Sub-3 marathoner, 4x finisher</span>
        </div>
      </Reveal>
    </section>
  );
}
