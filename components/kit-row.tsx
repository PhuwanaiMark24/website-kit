import Image from "next/image";
import { Button } from "@/components/ui/button";
import { LiveCounter } from "@/components/live-counter"
import { PreviewDialog } from "@/components/preview-dialog";
import type { Kit } from "@/lib/types";

export function KitRow({ kit, index }: { kit: Kit; index: number }) {
  return (
    <article className="grid grid-cols-12 gap-6 border-b border-foreground px-12 py-6">
      <p className="col-span-1 text-sm font-medium">
        {String(index + 1).padStart(2, "0")}
      </p>

      <div className="relative col-span-3 aspect-[4/3] bg-muted">
        <Image src={kit.thumbnail_url} alt="" fill sizes="318px" className="object-cover" />
      </div>

      <div className="col-span-5">
        <p className="text-[11px] uppercase tracking-[0.08em]">
          {kit.tags.map((t) => t.name).join(" ")}
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em]">{kit.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{kit.description}</p>
        <p className="mt-4 text-[11px] uppercase">{kit.meta}</p>
      </div>

      <div className="col-span-3 flex flex-col justify-between">
        <LiveCounter kitId={kit.id} initial={kit.download_count} />
        <div className="flex gap-3">
          <Button asChild size="lg">
            <a href={`/dl/${kit.slug}`}>Download</a>
          </Button>
          <PreviewDialog kit={kit} />
        </div>
      </div>
    </article>
  );
}