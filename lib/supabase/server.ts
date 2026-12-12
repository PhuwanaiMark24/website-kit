import { createClient } from "@supabase/supabase-js";

export function getServerClient() {
  return createClient(
    process.env.NEXT_PUBLIC1!,
    process.env.SUPABASE_SERVICE!,
    { auth: { persistSession: false } },
  );
}