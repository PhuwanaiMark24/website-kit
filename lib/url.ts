export type CatalogParams = { q?: string; tag?: string; sort?: string };

export function catalogHref(p: CatalogParams) {
  const sp = new URLSearchParams();
  if (p.q) sp.set("q", p.q);
  if (p.tag) sp.set("tag", p.tag);
  if (p.sort && p.sort !== "downloads") sp.set("sort", p.sort);
  const s = sp.toString();
  return s ? `/?${s}` : "/";
}