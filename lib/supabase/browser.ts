import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function getBrowserClient() {
    if(!client) {
        client = createClient(
            process.env.NEXT_PUBLIC1!,
            process.env.NEXT_PUBLIC2!,
        );
    }
    return client;
}