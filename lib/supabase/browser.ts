import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function getBrowserClient() {
    if(!client) {
        client = createClient(
            process.env.NEXT_PUBLIC_URL!,
            process.env.NEXT_PUBLIC_ANON!,
        );
    }
    return client;
}