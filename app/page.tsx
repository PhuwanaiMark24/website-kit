import { Suspense } from "react";
import Link from "next/link";
import { getKits } from "@/lib/kits";
import { FilterBar } from "@/components/filter-bar";
import { KitRow } from "@/components/kit-row";
import { PressContact } from "@/components/press-contact";

type SearchParams = Promise<{ q?: string; tag?: string; sort?: string }>;

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main>
      <section className="px-4 pb-12 pt-10 md:px-12 md:pt-16">
        <h1 className="font-display text-5xl font-bold leading-[0.9] tracking-[-0.03em] sm:text-7xl md:text-[148px]">
          Cribdeck
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          Web development notes from a first-year student. Written in Thai, free to download, no sign-up.
        </p>
      </section>

      <Suspense fallback={<p className="px-4 py-6 md:px-12">Loading sheets…</p>}>
        <Catalog searchParams={searchParams} />
      </Suspense>
      <PressContact />
    </main>
  );
}

async function Catalog({ searchParams }: { searchParams: SearchParams }) {
  const { q = "", tag = "", sort = "downloads" } = await searchParams;
  const all = await getKits();

  let list = all;

  if (tag) {
    list = list.filter((k) => k.tags.some((t) => t.slug === tag));
  }
  if (q) {
    const needle = q.toLowerCase();
    list = list.filter(
      (k) =>
        k.title.toLowerCase().includes(needle) ||
        k.description.toLowerCase().includes(needle),
    );
  }
  list =
    sort === "newest"
      ? [...list].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      : [...list].sort((a, b) => b.download_count - a.download_count);

  const counts = new Map<string, { slug: string; name: string; count: number }>();
  for (const k of all) {
    for (const t of k.tags) {
      const cur = counts.get(t.slug);
      if (cur) cur.count += 1;
      else counts.set(t.slug, { slug: t.slug, name: t.name, count: 1 });
    }
  }
  const tags = [...counts.values()].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <FilterBar q={q} tag={tag} sort={sort} total={all.length} tags={tags} />
      {list.length === 0 ? (
        <div className="px-4 py-12 md:px-12">
          <p className="font-display text-3xl font-bold tracking-[-0.02em]">
            No sheets match {q ? `"${q}"` : "these filters"}.
          </p>
          <Link href="/" className="mt-4 inline-block underline">
            Clear filters
          </Link>
        </div>
      ) : (
        list.map((k, i) => <KitRow key={k.id} kit={k} index={i} />)
      )}
    </>
  );
}