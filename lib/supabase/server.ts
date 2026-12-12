import { createClient } from "@supabase/supabase-js";

export function getServerClient() {
  return createClient(
    process.env.NEXT_PUBLIC_URL!,
    process.env.SUPABASE_SERVICE!,
    { auth: { persistSession: false } },
  );
}