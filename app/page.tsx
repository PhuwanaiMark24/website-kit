import { Suspense } from "react";
import { getKits } from "@/lib/kits";
import { PressContact } from "@/components/press-contact";

export default function Home() {
  return (
    <main>
      <Suspense fallback={<p className="px-12 py-6">Loading kits…</p>}>
        <KitList />
      </Suspense>
      <PressContact />
    </main>
  );
}

async function KitList() {
  const kits = await getKits();
  return (
    <ul className="px-12 py-6">
      {kits.map((k) => (
        <li key={k.id}>{k.title} — {k.download_count}</li>
      ))}
    </ul>
  );
}
