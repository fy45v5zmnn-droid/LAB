import Image from "next/image";
import { Reveal } from "@/components/cadence/reveal";

const IMG = (id: string) => `https://images.unsplash.com/photo-${id}?w=900&h=700&fit=crop&q=75&auto=format`;

export function SportCoverage() {
  return (
    <section id="sports" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
      <Reveal className="max-w-xl">
        <div className="cad-mono text-[11px] uppercase tracking-[0.18em] text-(--cad-accent)">
          Built around the block
        </div>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          Marathon training pulls in everything else.
        </h2>
      </Reveal>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <Reveal className="md:col-span-2">
          <div className="group relative h-64 overflow-hidden rounded-3xl border border-(--cad-line) md:h-80">
            <Image
              src={IMG("1552674605-db6ffd4facb5")}
              alt="Runners on an open road during a long-distance race"
              fill
              sizes="(min-width: 768px) 1152px, 100vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-(--cad-ink) via-(--cad-ink)/10 to-transparent" />
            <div className="absolute bottom-0 left-0 p-7">
              <h3 className="text-2xl font-semibold">Marathon prep</h3>
              <p className="mt-1.5 max-w-[40ch] text-sm text-(--cad-text-dim)">
                Long runs, tempo work, and taper weeks, tracked against how well you are
                actually recovering between them.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="group relative h-56 overflow-hidden rounded-3xl border border-(--cad-line)">
            <Image
              src={IMG("1502904550040-7534597429ae")}
              alt="Close-up of running shoes striking pavement"
              fill
              sizes="(min-width: 768px) 560px, 100vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-(--cad-ink) via-(--cad-ink)/5 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6">
              <h3 className="text-xl font-semibold">Running</h3>
              <p className="mt-1 text-sm text-(--cad-text-dim)">Easy, tempo, and interval days, told apart.</p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="group relative h-56 overflow-hidden rounded-3xl border border-(--cad-line)">
            <Image
              src={IMG("1541625602330-2277a4c46182")}
              alt="Cyclist on a road bike leaning into a turn"
              fill
              sizes="(min-width: 768px) 560px, 100vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-(--cad-ink) via-(--cad-ink)/5 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6">
              <h3 className="text-xl font-semibold">Cycling</h3>
              <p className="mt-1 text-sm text-(--cad-text-dim)">Cross-training load that still counts.</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
