import { Suspense } from "react";
import Link from "next/link";
import { isAdmin } from "@/lib/admin";
import { getServerClient } from "@/lib/supabase/server";
import { PasscodeForm } from "@/components/passcode-form";
import { Button } from "@/components/ui/button";
import { createTag, deleteTag, logout, renameTag, saveTagKits } from "./actions";

export const metadata = { title: "Tags", robots: { index: false } };

type SearchParams = Promise<{ tag?: string; error?: string }>;

const MESSAGES: Record<string, string> = {
  duplicate: "That tag name already exists.",
  "invalid-name": "Use 1–32 characters with at least one letter or number.",
  failed: "Something went wrong. Try again.",
};

export default function TagsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<main className="px-4 py-12 md:px-12" />}>
      <TagsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function TagsContent({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin())) {
    return (
      <main className="px-4 py-12 md:px-12">
        <h1 className="font-display text-4xl font-bold tracking-[-0.02em] sm:text-5xl md:text-7xl">Enter the passcode.</h1>
        <PasscodeForm />
      </main>
    );
  }
  const { tag, error } = await searchParams;
  return <TagsAdmin tagId={tag} error={error} />;
}

async function TagsAdmin({ tagId, error }: { tagId?: string; error?: string }) {
  const supabase = getServerClient();
  const [{ data: tags }, { data: kits }, { data: links }] = await Promise.all([
    supabase.from("tags").select("id, name, slug").order("name"),
    supabase.from("kits").select("id, title").order("title"),
    supabase.from("kit_tags").select("kit_id, tag_id"),
  ]);

  const countByTag = new Map<string, number>();
  for (const l of links ?? []) {
    countByTag.set(l.tag_id, (countByTag.get(l.tag_id) ?? 0) + 1);
  }
  const selected = (tags ?? []).find((t) => t.id === tagId);
  const linkedKitIds = new Set(
    (links ?? []).filter((l) => l.tag_id === tagId).map((l) => l.kit_id),
  );

  return (
    <main className="px-4 py-12 md:px-12">
      <div className="flex items-start justify-between">
        <h1 className="font-display text-5xl font-bold tracking-[-0.02em] md:text-7xl">Tags</h1>
        <form action={logout}>
          <Button type="submit" variant="outline">Sign out</Button>
        </form>
      </div>

      {error && (
        <p role="alert" className="mt-6 bg-signal px-3 py-2 text-sm">
          {MESSAGES[error] ?? MESSAGES.failed}
        </p>
      )}

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12">
        <section className="md:col-span-8">
          <div className="overflow-x-auto">
          <table className="w-full min-w-[320px] text-left">
            <thead>
              <tr className="border-b border-border text-[11px] uppercase tracking-[0.08em]">
                <th className="py-2 font-normal">Tag</th>
                <th className="py-2 font-normal">Sheets</th>
                <th className="py-2 font-normal" />
              </tr>
            </thead>
            <tbody>
              {(tags ?? []).map((t) => (
                <tr key={t.id} className={`border-b border-border ${t.id === tagId ? "bg-muted" : ""}`}>
                  <td className="py-3">{t.name}</td>
                  <td className="py-3">{countByTag.get(t.id) ?? 0}</td>
                  <td className="py-3 text-right">
                    <Link href={`/tags?tag=${t.id}`} className="underline">Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>

          <form action={createTag} className="mt-8 flex gap-3">
            <input
              name="name"
              required
              maxLength={32}
              placeholder="New tag"
              className="flex-1 border-b-2 border-foreground bg-transparent py-2 outline-none"
            />
            <Button type="submit">Add tag</Button>
          </form>
        </section>

        <section className="md:col-span-4">
          {selected ? (
            <>
              <p className="text-[11px] uppercase tracking-[0.08em]">Edit tag</p>
              <form action={renameTag} className="mt-3 flex gap-3">
                <input type="hidden" name="id" value={selected.id} />
                <input
                  name="name"
                  defaultValue={selected.name}
                  required
                  maxLength={32}
                  className="flex-1 border-b-2 border-foreground bg-transparent py-2 outline-none"
                />
                <Button type="submit">Save</Button>
              </form>
              <form action={deleteTag} className="mt-3">
                <input type="hidden" name="id" value={selected.id} />
                <Button type="submit" variant="outline">Delete tag</Button>
              </form>

              <p className="mt-10 text-[11px] uppercase tracking-[0.08em]">Sheets with this tag</p>
              <form action={saveTagKits} className="mt-3">
                <input type="hidden" name="tagId" value={selected.id} />
                {(kits ?? []).map((k) => (
                  <label key={k.id} className="flex items-center gap-3 border-b border-border py-2">
                    <input type="checkbox" name="kit" value={k.id} defaultChecked={linkedKitIds.has(k.id)} />
                    {k.title}
                  </label>
                ))}
                <Button type="submit" className="mt-4">Save sheets</Button>
              </form>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Pick a tag from the list to edit it.</p>
          )}
        </section>
      </div>
    </main>
  );
}