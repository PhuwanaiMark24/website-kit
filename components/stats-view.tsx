"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { fmt, timeTH } from "@/lib/format";
import { getBrowserClient } from "@/lib/supabase/browser";
import type { Stats } from "@/lib/types";

export function StatsView({ initial }: { initial: Stats }) {
  const [stats, setStats] = useState(initial);
  const [updated, setUpdated] = useState<Date | null>(null);
  const [range, setRange] = useState<"7" | "30" | "all">("7");
  const fetching = useRef(false);

  useEffect(() => {
    async function refetch() {
      if (fetching.current) return;
      fetching.current = true;
      try {
        const res = await fetch("/api/stats", { cache: "no-store" });
        if (res.ok) {
          setStats(await res.json());
          setUpdated(new Date());
        }
      } finally {
        fetching.current = false;
      }
    }

    const supabase = getBrowserClient();
    const channel = supabase
      .channel("dashboard-stats")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "kits" }, () => {
        refetch();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const first = stats.by_tag[0];
  const topTag = first && first.downloads > 0 ? first.name : "None";

  const kpis = [
    { label: "Total downloads", value: fmt(stats.total) },
    { label: "Downloads today", value: fmt(stats.today) },
    { label: "Unique visitors today", value: fmt(stats.visitors_today) },
    { label: "Top tag today", value: topTag },
  ];

  const maxTag = Math.max(...stats.by_tag.map((t) => t.downloads), 1);
  const max7 = Math.max(...stats.last7.map((d) => d.downloads), 1);

  return (
    <div className="px-4 py-8 md:px-12 md:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-5xl font-bold leading-none tracking-[-0.02em] md:text-[96px]">Dashboard</h1>
        <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.08em]">
          <span className="inline-block size-2 rounded-full bg-signal" />
          Live
          {updated && <span>· updated {updated.toLocaleTimeString("en-GB", { timeZone: "Asia/Bangkok" })}</span>}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {(["7", "30", "all"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRange(r)}
            className={`px-3 py-1 text-[11px] uppercase tracking-[0.08em] ${
              range === r ? "bg-foreground text-background" : "border border-foreground"
            }`}
          >
            {r === "all" ? "All time" : `${r} days`}
          </button>
        ))}
        <Button asChild variant="outline">
          <a href={`/api/export?range=${range}`}>Export CSV</a>
        </Button>
      </div>

      <div className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="border-t border-border pt-3">
            <p className="text-[11px] uppercase tracking-[0.08em]">{k.label}</p>
            <p className="mt-2 font-display text-4xl font-bold leading-none md:text-7xl">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12">
        <section className="md:col-span-8">
          <p className="text-[11px] uppercase tracking-[0.08em]">(A) Downloads by tag · today</p>
          <div className="overflow-x-auto">
          <table className="mt-3 w-full min-w-[480px] text-left">
            <thead>
              <tr className="border-b border-border text-[11px] uppercase tracking-[0.08em]">
                <th className="py-2 font-normal">Tag</th>
                <th className="py-2 font-normal">Downloads</th>
                <th className="py-2 font-normal">Unique visitors</th>
                <th className="w-1/3 py-2 font-normal" />
              </tr>
            </thead>
            <tbody>
              {stats.by_tag.map((t) => (
                <tr key={t.slug} className="border-b border-border">
                  <td className="py-3">{t.name}</td>
                  <td className="py-3">{fmt(t.downloads)}</td>
                  <td className="py-3">{fmt(t.visitors)}</td>
                  <td className="py-3">
                    <div className="h-2 bg-foreground" style={{ width: `${(t.downloads / maxTag) * 100}%` }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            A sheet with several tags counts toward each tag, so tag totals can add up to more than today&apos;s total.
          </p>
        </section>

        <section className="md:col-span-4">
          <p className="text-[11px] uppercase tracking-[0.08em]">(B) Recent activity</p>
          <ul className="mt-3">
            {stats.recent.map((r, i) => (
              <li key={i} className="flex justify-between border-b border-border py-3">
                <div>
                  <p>{r.title}</p>
                  <p className="text-[11px] text-muted-foreground">Visitor #{r.visitor}</p>
                </div>
                <span>{timeTH(r.created_at)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12">
        <section className="md:col-span-8">
          <p className="text-[11px] uppercase tracking-[0.08em]">(C) Downloads · last 7 days</p>
          <div className="mt-3 flex h-64 items-stretch gap-2 md:gap-6">
            {stats.last7.map((d, i) => {
              const isToday = i === stats.last7.length - 1;
              return (
                <div key={d.day} className="flex h-full flex-1 flex-col items-center">
                  <span className="mb-1 text-sm font-medium">{d.downloads}</span>
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className={isToday ? "w-full bg-signal" : "w-full bg-foreground"}
                      style={{ height: `${(d.downloads / max7) * 100}%` }}
                    />
                  </div>
                  <span className="mt-2 text-[11px] uppercase">{isToday ? "Today" : d.day.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="md:col-span-4">
          <p className="text-[11px] uppercase tracking-[0.08em]">(D) Top sheets</p>
          <ol className="mt-3">
            {stats.top_kits.map((k, i) => (
              <li key={k.slug} className="flex justify-between border-b border-border py-3">
                <span>
                  <span className="mr-3 text-[11px]">{String(i + 1).padStart(2, "0")}</span>
                  {k.title}
                </span>
                <span>{fmt(k.download_count)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}