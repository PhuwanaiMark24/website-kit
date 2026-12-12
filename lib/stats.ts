import { getServerClient } from "@/lib/supabase/server";
import type { Stats } from "@/lib/types";

export async function getStats(): Promise<Stats> {
    const supabase = getServerClient();
    const {data, error} = await supabase.rpc("get_stats");
    
    if(error){
        throw new Error(error.message);
    }
    return data as Stats;
}