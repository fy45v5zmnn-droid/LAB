"use client";

import { useEffect, useState } from "react";
import { Nav, type PageId } from "./nav";
import { HomePage } from "./home-page";
import { PlanPage } from "./plan-page";
import { ChargePage } from "./charge-page";
import { RecordsPage } from "./records-page";
import { DataPage } from "./data-page";
import { todayGlobalIndex } from "@/lib/loadlog/data";
import { adaptWindowFor, isAdaptOverridden, type AdaptWindow } from "@/lib/loadlog/engine";

const REDUCE_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function Dashboard() {
  const [page, setPage] = useState<PageId>("home");
  const [tick, setTick] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [sig, setSig] = useState<AdaptWindow>({ level: "low", reason: null, from: 0, to: 0 });
  const [pageEntering, setPageEntering] = useState(false);

  useEffect(() => {
    // Recomputed from localStorage (feedback/recovery entries) after mount
    // and whenever a child reports a save via `tick` — SSR has no signal.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSig(adaptWindowFor(todayGlobalIndex));
  }, [tick]);

  function refresh() {
    setTick((t) => t + 1);
  }
  function dismissAdapt() {
    refresh();
  }
  function changePage(id: PageId) {
    if (id === page) return;
    setPage(id);
    const reduced = typeof window !== "undefined" && window.matchMedia?.(REDUCE_MOTION_QUERY).matches;
    if (!reduced) {
      setPageEntering(false);
      requestAnimationFrame(() => requestAnimationFrame(() => setPageEntering(true)));
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const planFlag: "none" | "moderate" | "high" = isAdaptOverridden() ? "none" : sig.level === "low" ? "none" : sig.level;

  return (
    <div className="loadlog min-h-screen px-5 pb-32 pt-6 sm:px-0">
      <div className="mx-auto max-w-[980px] sm:px-5">
        <div key={`${page}-${resetKey}`} className="ll-motion-safe" style={{ animation: pageEntering ? "ll-page-in .5s cubic-bezier(.22,.9,.32,1)" : "none" }}>
          {page === "home" && <HomePage sig={sig} onRefresh={refresh} onDismiss={dismissAdapt} />}
          {page === "plan" && <PlanPage sig={sig} onDismiss={dismissAdapt} />}
          {page === "charge" && <ChargePage />}
          {page === "records" && <RecordsPage />}
          {page === "data" && (
            <DataPage
              onReset={() => {
                setResetKey((k) => k + 1);
                refresh();
              }}
            />
          )}
        </div>
      </div>
      <Nav current={page} onChange={changePage} planFlag={planFlag} />
    </div>
  );
}
