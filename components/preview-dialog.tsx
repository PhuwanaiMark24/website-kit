"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { LiveCounter } from "@/components/live-counter";
import { BRAND } from "@/lib/brand";
import type { Kit } from "@/lib/types";

export function PreviewDialog({ kit }: { kit: Kit }) {
  const [copied, setCopied] = useState(false);

async function copyBoilerplate() {
  await navigator.clipboard.writeText(BRAND.boilerplate);
  setCopied(true);
  setTimeout(() => setCopied(false), 2000);
}

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg">Preview</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-bold tracking-[-0.02em]">
            {kit.title}
          </DialogTitle>
          <DialogDescription>{kit.description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 md:grid-cols-2">
            <div className="relative aspect-[4/3] bg-muted">
                <Image
                src={kit.thumbnail_url}
                alt=""
                fill
                sizes="(min-width: 768px) 384px, 100vw"
                className="object-cover"
                />
            </div>
            <div className="flex flex-col justify-between">
                <div>
                <p className="text-[11px] uppercase tracking-[0.08em]">
                    {kit.tags.map((t) => t.name).join(" ")}
                </p>
                <p className="mt-2 text-[11px] uppercase">{kit.meta}</p>
                </div>
                <LiveCounter kitId={kit.id} initial={kit.download_count} />
            </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={copyBoilerplate}>
            {copied ? "Copied" : "Copy boilerplate"}
          </Button>
          <Button asChild>
            <a href={`/dl/${kit.slug}`}>Download</a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}