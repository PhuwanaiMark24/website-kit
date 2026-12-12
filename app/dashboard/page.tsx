import { Suspense } from "react";
import { getStats } from "@/lib/stats";
import { StatsView } from "@/components/stats-view";
import { PressContact } from "@/components/press-contact";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <main>
      <Suspense fallback={<p className="px-4 py-12 md:px-12">Loading stats…</p>}>
        <DashboardData />
      </Suspense>
      <PressContact />
    </main>
  );
}

async function DashboardData() {
  const initial = await getStats();
  return <StatsView initial={initial} />;
}