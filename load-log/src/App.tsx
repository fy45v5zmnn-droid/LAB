import { useState } from "react";
import { AppShell, type PageId } from "./components/layout/AppShell";
import { DashboardHome } from "./pages/DashboardHome";
import { TrainingPlan } from "./pages/TrainingPlan";
import { Trends } from "./pages/Trends";
import { Activities } from "./pages/Activities";
import { EntryPanel } from "./features/entry/EntryPanel";
import { useAppData } from "./lib/useAppData";

export default function App() {
  const data = useAppData();
  const [page, setPage] = useState<PageId>("home");
  const [entryDate, setEntryDate] = useState<string | null>(null);

  function openEntry(date?: string) {
    setEntryDate(date ?? data.today);
  }

  function navigate(id: PageId) {
    setPage(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <AppShell page={page} onNavigate={navigate} onLogDay={() => openEntry()}>
        {page === "home" && <DashboardHome data={data} onLogDay={() => openEntry()} />}
        {page === "plan" && <TrainingPlan data={data} onLogDay={(d) => openEntry(d)} />}
        {page === "trends" && <Trends data={data} onLogDay={() => openEntry()} />}
        {page === "activity" && <Activities data={data} />}
      </AppShell>

      <EntryPanel
        open={entryDate !== null}
        date={entryDate ?? data.today}
        existing={entryDate ? data.entries[entryDate] : undefined}
        onClose={() => setEntryDate(null)}
        onSave={data.saveEntry}
      />
    </>
  );
}
