import type { Metadata } from "next";
import { MarketingNav } from "@/components/cadence/marketing/nav";
import { Hero } from "@/components/cadence/marketing/hero";
import { StatStrip } from "@/components/cadence/marketing/stat-strip";
import { CapabilityBento } from "@/components/cadence/marketing/capability-bento";
import { InsightSplit } from "@/components/cadence/marketing/insight-split";
import { SportCoverage } from "@/components/cadence/marketing/sport-coverage";
import { Testimonial } from "@/components/cadence/marketing/testimonial";
import { FinalCta } from "@/components/cadence/marketing/final-cta";
import { MarketingFooter } from "@/components/cadence/marketing/footer";

export const metadata: Metadata = {
  title: "Cadence",
  description: "Train by what your body actually says. Recovery, effort, and training load across running, cycling, and strength.",
};

export default function CadenceMarketingPage() {
  return (
    <div className="cadence min-h-screen">
      <MarketingNav />
      <Hero />
      <StatStrip />
      <CapabilityBento />
      <InsightSplit />
      <SportCoverage />
      <Testimonial />
      <FinalCta />
      <MarketingFooter />
    </div>
  );
}
