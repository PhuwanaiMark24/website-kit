import Link from "next/link";
import { catalogHref } from "@/lib/url";

type Props = {
  q: string;
  tag: string;
  sort: string;
  total: number;
  tags: { slug: string; name: string; count: number }[];
};

const pill = (active: boolean) =>
  `whitespace-nowrap px-4 py-3 text-sm uppercase tracking-[0.08em] ${active ? "bg-foreground text-background" : ""}`;

export function FilterBar({ q, tag, sort, total, tags }: Props) {
  return (
    <div className="flex flex-wrap border-y-2 border-foreground">
      <form action="/" method="get" className="min-w-64 flex-1 px-4 py-3 md:px-12">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search sheets"
          className="w-full bg-transparent outline-none"
        />
        {tag && <input type="hidden" name="tag" value={tag} />}
        {sort !== "downloads" && <input type="hidden" name="sort" value={sort} />}
      </form>

      <nav className="flex w-full overflow-x-auto md:w-auto">
        <Link href={catalogHref({ q, sort })} className={pill(!tag)}>
          All {total}
        </Link>
        {tags.map((t) => (
          <Link key={t.slug} href={catalogHref({ q, tag: t.slug, sort })} className={pill(tag === t.slug)}>
            {t.name} {t.count}
          </Link>
        ))}
      </nav>

      <nav className="flex w-full overflow-x-auto md:w-auto">
        <Link href={catalogHref({ q, tag, sort: "downloads" })} className={pill(sort === "downloads")}>
          Most downloaded
        </Link>
        <Link href={catalogHref({ q, tag, sort: "newest" })} className={pill(sort === "newest")}>
          Newest
        </Link>
      </nav>
    </div>
  );
}