import Link from "next/link";
import { Activity } from "lucide-react";

export function MarketingFooter() {
  return (
    <footer className="border-t border-(--cad-line)">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-10 text-sm text-(--cad-muted) sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2 font-medium text-(--cad-text-dim)">
          <Activity className="size-4 text-(--cad-accent)" strokeWidth={2} />
          Cadence
        </div>
        <div className="flex items-center gap-6">
          <a href="#capabilities" className="transition hover:text-(--cad-text)">
            Capabilities
          </a>
          <a href="#sports" className="transition hover:text-(--cad-text)">
            Sports
          </a>
          <Link href="/cadence/app" className="transition hover:text-(--cad-text)">
            Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
