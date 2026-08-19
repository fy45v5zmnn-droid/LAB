import Link from "next/link";
import { Activity } from "lucide-react";

export function MarketingNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-(--cad-line) bg-(--cad-ink)/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/cadence" className="flex items-center gap-2 font-semibold tracking-tight">
          <Activity className="size-5 text-(--cad-accent)" strokeWidth={2} />
          Cadence
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-(--cad-muted) md:flex">
          <a href="#capabilities" className="transition hover:text-(--cad-text)">
            Capabilities
          </a>
          <a href="#sports" className="transition hover:text-(--cad-text)">
            Sports
          </a>
        </nav>
        <Link
          href="/cadence/app"
          className="rounded-full bg-(--cad-accent) px-4 py-2 text-sm font-medium text-(--cad-ink) transition hover:brightness-110 active:scale-[0.98]"
        >
          Open dashboard
        </Link>
      </div>
    </header>
  );
}
