import { getServerClient } from "@/lib/supabase/server";

const cell = (s: string) => `"${s.replaceAll('"', '""')}"`;

export async function GET(request: Request) {
    const range = new URL(request.url).searchParams.get("range") ?? "7";
    const days = range === "30" ? 30 : range === "all" ? null : 7;

    const since = days ? new Date(Date.now() - days * 86_400_000).toISOString() : null;

    // Supabase returns at most 1,000 rows per request, so fetch page by page until done
    const supabase = getServerClient();
    const PAGE = 1000;
    const rows: { created_at: string; kits: unknown }[] = [];
    for (let from = 0; ; from += PAGE) {
        let query = supabase
            .from("downloads")
            .select("created_at, kits(title)")
            .order("id")
            .range(from, from + PAGE - 1);
        if (since) query = query.gte("created_at", since);
        const { data, error } = await query;
        if (error) return new Response(error.message, { status: 500 });
        rows.push(...((data ?? []) as { created_at: string; kits: unknown }[]));
        if (!data || data.length < PAGE) break;
    }

    const counts = new Map<string, number>();
    for (const row of rows) {
        const title = (row.kits as unknown as { title: string } | null)?.title ?? "Unknown";
        const day = new Date(row.created_at).toLocaleDateString("sv-SE", { timeZone: "Asia/Bangkok" });
        const key = `${day}|${title}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    const lines = [...counts.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, n]) => {
        const [day, title] = key.split("|");
        return `${day},${cell(title)},${n}`;
        });

    const csv = "date,sheet,downloads\n" + lines.join("\n");
    return new Response(csv, {
        headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="downloads-${range}.csv"`,
        },
    });
}