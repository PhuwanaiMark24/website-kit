import { getServerClient } from "@/lib/supabase/server";
import type { Kit, Tag } from "@/lib/types";

type KitRow = Omit<Kit, "tags"> & { kit_tags: { tags: Tag }[] };

export async function getKits(): Promise<Kit[]> {
  const supabase = getServerClient();
  const { data, error } = await supabase
    .from("kits")
    .select("*, kit_tags(tags(id, name, slug))")
    .order("download_count", { ascending: false });

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as KitRow[]).map(({ kit_tags, ...kit }) => ({
    ...kit,
    tags: kit_tags.map((kt) => kt.tags),
  }));
}