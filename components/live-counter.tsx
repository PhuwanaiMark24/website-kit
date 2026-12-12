"use client";

import { useEffect, useId, useState } from "react";
import { getBrowserClient } from "@/lib/supabase/browser";

export function LiveCounter({ kitId, initial }: { kitId: string; initial: number }) {
  const [count, setCount] = useState(initial);
  const [bumped, setBumped] = useState(false);
  const uid = useId(); 

  useEffect(() => {
    const supabase = getBrowserClient();
    const channel = supabase
      .channel(`kit-${kitId}-${uid}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "kits", filter: `id=eq.${kitId}` },
        (payload) => {
        setCount(payload.new.download_count as number);
        setBumped(true);
        setTimeout(() => setBumped(false), 3000);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [kitId, uid]);

  return (
    <div>
      <span className="font-display text-6xl font-bold tracking-[-0.02em]">
        {count.toLocaleString("en-US")}
      </span>
      {bumped && <span className="ml-2 bg-signal px-1 text-xs">+1</span>}
      <p className="text-[11px] uppercase tracking-[0.08em]">Downloads</p>
    </div>
  );
}