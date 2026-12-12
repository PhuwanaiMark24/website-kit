import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getServerClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const cookieStore = await cookies();
  const existing = cookieStore.get("visitor_id")?.value;
  const visitorId = existing && UUID.test(existing) ? existing : crypto.randomUUID();
  const isNew = visitorId !== existing;

  const supabase = getServerClient();
  const { data: filePath, error } = await supabase.rpc("track_download", {
    kit_slug: slug,
    visitor: visitorId,
  });

    if (error || !filePath) {
    return new NextResponse("Not found", { status: 404 });
    }

    const res = NextResponse.redirect(new URL(filePath as string, request.url));

    if (isNew) {
    res.cookies.set("visitor_id", visitorId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
    });
    }
    return res;
}