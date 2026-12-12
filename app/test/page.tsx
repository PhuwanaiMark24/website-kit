import { Suspense } from "react";
import { getServerClient } from "@/lib/supabase/server";

async function Result() {
  const supabase = getServerClient();
  const { data, error } = await supabase.from("kits").select("id").limit(1);
  return <pre className="p-12">{JSON.stringify({ data, error }, null, 2)}</pre>;
}

export default function TestPage() {
  return (
    <Suspense fallback={<p className="p-12">Loading…</p>}>
      <Result />
    </Suspense>
  );
}
