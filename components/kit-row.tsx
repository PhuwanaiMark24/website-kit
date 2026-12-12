import Image from "next/image";
import { Button } from "@/components/ui/button";
import { LiveCounter } from "@/components/live-counter"
import { PreviewDialog } from "@/components/preview-dialog";
import type { Kit } from "@/lib/types";

export function KitRow({ kit, index }: { kit: Kit; index: number }) {
  return (
    <article className="grid grid-cols-1 gap-6 border-b border-foreground px-4 py-6 md:grid-cols-12 md:px-12">
      <p className="text-sm font-medium md:col-span-1">
        {String(index + 1).padStart(2, "0")}
      </p>

      <div className="relative aspect-[4/3] bg-muted md:col-span-3">
        <Image src={kit.thumbnail_url} alt="" fill sizes="(min-width: 768px) 318px, 100vw" className="object-cover" />
      </div>

      <div className="md:col-span-5">
        <p className="text-[11px] uppercase tracking-[0.08em]">
          {kit.tags.map((t) => t.name).join(" ")}
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em]">{kit.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{kit.description}</p>
        <p className="mt-4 text-[11px] uppercase">{kit.meta}</p>
      </div>

      <div className="flex flex-col justify-between gap-4 md:col-span-3">
        <LiveCounter kitId={kit.id} initial={kit.download_count} />
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href={`/dl/${kit.slug}`}>Download</a>
          </Button>
          <PreviewDialog kit={kit} />
        </div>
      </div>
    </article>
  );
}