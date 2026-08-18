import { Rocket, Sparkles, ShieldCheck } from "lucide-react";
import { GlowCard } from "@/components/ui/spotlight-card";

export function Default() {
  return (
    <div className="w-screen h-screen flex flex-row items-center justify-center gap-10 custom-cursor bg-black">
      <GlowCard glowColor="blue">
        <div className="flex h-full flex-col items-start justify-end text-white">
          <Rocket className="mb-3 size-6 text-blue-300" />
          <h3 className="text-lg font-semibold">Launch faster</h3>
          <p className="text-sm text-white/60">
            Ship features without waiting on infrastructure.
          </p>
        </div>
      </GlowCard>
      <GlowCard glowColor="purple">
        <div className="flex h-full flex-col items-start justify-end text-white">
          <Sparkles className="mb-3 size-6 text-purple-300" />
          <h3 className="text-lg font-semibold">Delight users</h3>
          <p className="text-sm text-white/60">
            Micro-interactions that make the product feel alive.
          </p>
        </div>
      </GlowCard>
      <GlowCard glowColor="green">
        <div className="flex h-full flex-col items-start justify-end text-white">
          <ShieldCheck className="mb-3 size-6 text-green-300" />
          <h3 className="text-lg font-semibold">Stay reliable</h3>
          <p className="text-sm text-white/60">
            Built on primitives that are easy to reason about.
          </p>
        </div>
      </GlowCard>
    </div>
  );
}
