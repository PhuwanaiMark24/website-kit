"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  checkPasscode,
  clearAdminSession,
  createAdminSession,
  requireAdmin,
} from "@/lib/admin";
import { getServerClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/slug";

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  const passcode = String(formData.get("passcode") ?? "");
  if (!checkPasscode(passcode)) {
    await new Promise((r) => setTimeout(r, 1000));
    return "Wrong passcode.";
  }
  await createAdminSession();
  redirect("/tags");
}

export async function logout() {
  await clearAdminSession();
  redirect("/tags");
}

function cleanName(raw: FormDataEntryValue | null) {
  const name = String(raw ?? "").trim();
  if (name.length < 1 || name.length > 32) return null;
  return name;
}

const errorCode = (code?: string) => (code === "23505" ? "duplicate" : "failed");

export async function createTag(formData: FormData) {
  await requireAdmin();
  const name = cleanName(formData.get("name"));
  if (!name || !slugify(name)) redirect("/tags?error=invalid-name");

  const supabase = getServerClient();
  const { error } = await supabase.from("tags").insert({ name, slug: slugify(name) });
  if (error) redirect(`/tags?error=${errorCode(error.code)}`);

  revalidatePath("/tags");
  revalidatePath("/");
  redirect("/tags");
}

export async function renameTag(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = cleanName(formData.get("name"));
  const back = `/tags?tag=${encodeURIComponent(id)}`;
  if (!id || !name || !slugify(name)) redirect(`${back}&error=invalid-name`);

  const supabase = getServerClient();
  const { error } = await supabase
    .from("tags")
    .update({ name, slug: slugify(name) })
    .eq("id", id);
  if (error) redirect(`${back}&error=${errorCode(error.code)}`);

  revalidatePath("/tags");
  revalidatePath("/");
  redirect(back);
}

export async function deleteTag(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/tags");

  const supabase = getServerClient();
  const { error } = await supabase.from("tags").delete().eq("id", id); // linked kit_tags rows are removed too (on delete cascade)
  if (error) redirect("/tags?error=failed");

  revalidatePath("/tags");
  revalidatePath("/");
  redirect("/tags");
}

export async function saveTagKits(formData: FormData) {
  await requireAdmin();
  const tagId = String(formData.get("tagId") ?? "");
  const kitIds = formData.getAll("kit").map(String);
  const back = `/tags?tag=${encodeURIComponent(tagId)}`;

  const supabase = getServerClient();
  const { error: delError } = await supabase.from("kit_tags").delete().eq("tag_id", tagId);
  if (delError) redirect(`${back}&error=failed`);

  if (kitIds.length > 0) {
    const { error } = await supabase
      .from("kit_tags")
      .insert(kitIds.map((kit_id) => ({ kit_id, tag_id: tagId })));
    if (error) redirect(`${back}&error=failed`);
  }

  revalidatePath("/tags");
  revalidatePath("/");
  redirect(back);
}