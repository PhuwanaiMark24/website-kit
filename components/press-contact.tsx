"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const EMAIL = "press@kithub.example";

export function PressContact() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="grid grid-cols-12 gap-6 border-t-2 border-foreground px-12 pb-12 pt-7">
      <div className="col-span-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em]">(E) Press contact</p>
        <p className="text-sm text-muted-foreground">
            Journalists and agencies: write to the press desk for interviews, embargoed material and larger files.
        </p>
      </div>
      <p className="col-span-6 font-display text-5xl font-bold tracking-[-0.02em]">{EMAIL}</p>
      <div className="col-span-3">
        <Button variant="outline" onClick={handleCopy}>
            {copied ? "Copied" : "Copy email"}
        </Button>
        <p className="mt-2 text-xs text-muted-foreground">Replies within one working day.</p>
      </div>
    </section>
  );
}