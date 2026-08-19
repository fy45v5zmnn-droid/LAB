"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { HeartPulse } from "lucide-react";
import { today } from "@/lib/cadence/data";

const HERO_IMG =
  "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200&h=1500&fit=crop&q=75&auto=format";

const MotionImage = motion.create(Image);

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 60]);

  return (
    <section ref={ref} className="relative overflow-hidden pt-16 md:pt-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-20">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1 className="text-balance text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
            Train by what your body actually says.
          </h1>
          <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-(--cad-muted)">
            HRV, heart rate, and effort across running, cycling, and strength, read together
            instead of scattered across three apps.
          </p>
          <div className="mt-8">
            <Link
              href="/cadence/app"
              className="inline-flex items-center rounded-full bg-(--cad-accent) px-6 py-3.5 text-sm font-semibold text-(--cad-ink) shadow-[0_0_40px_-8px_var(--cad-accent-glow)] transition hover:brightness-110 active:scale-[0.98]"
            >
              Open dashboard
            </Link>
          </div>
        </motion.div>

        <motion.div
          className="relative"
          initial={reduce ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-(--cad-line)">
            <MotionImage
              src={HERO_IMG}
              alt="Runner mid-stride on an empty road at dusk"
              fill
              priority
              sizes="(min-width: 768px) 560px, 100vw"
              className="object-cover"
              style={{ y, scale: 1.12 }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-(--cad-ink)/70 via-transparent to-transparent" />
          </div>

          <div className="cad-glass absolute -bottom-6 -left-6 w-56 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-(--cad-muted)">
              <HeartPulse className="size-4 text-(--cad-accent)" strokeWidth={2} />
              <span className="cad-mono text-[11px] uppercase tracking-wide">Recovery today</span>
            </div>
            <div className="cad-mono cad-tabular mt-2 text-3xl font-semibold">
              {today.recovery}
              <span className="text-base font-normal text-(--cad-muted)">%</span>
            </div>
            <div className="cad-mono mt-1 text-xs text-(--cad-muted)">
              HRV {today.hrv}ms &middot; RHR {today.rhr}bpm
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
