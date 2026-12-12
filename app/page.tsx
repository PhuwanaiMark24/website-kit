import { Button } from "@/components/ui/button";
import { PressContact } from "@/components/press-contact";

export default function Home() {
  return (
    <main className="p-12">
      <h1 className="font-display text-[96px] font-bold tracking-[-0.02em] leading-none">
        Website Kit
      </h1>
      <p className="mt-6 text-base">Body text in Funnel Sans.</p>
      <span className="bg-signal px-2">Live</span>
      <div className="mt-6">
        <Button>Download</Button>
      </div>
      <PressContact/>
    </main>
  );
}
