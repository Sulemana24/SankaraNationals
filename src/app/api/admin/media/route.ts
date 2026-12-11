import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const isPublic = searchParams.get("isPublic");
  const eventType = searchParams.get("eventType");
  const seasonId = searchParams.get("seasonId");
  const matchId = searchParams.get("matchId");
  const limit = searchParams.get("limit");

  let query = supabase
    .from("media_galleries")
    .select(`
      *,
      media_items(*)
    `)
    .order("created_at", { ascending: false });

  if (isPublic !== null) {
    query = query.eq("is_public", isPublic === "true");
  }
  if (eventType) {
    query = query.eq("event_type", eventType);
  }
  if (seasonId) {
    query = query.eq("season_id", seasonId);
  }
  if (matchId) {
    query = query.eq("match_id", matchId);
  }
  if (limit) {
    query = query.limit(parseInt(limit));
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ galleries: data });
}

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  const { data, error } = await supabase
    .from("media_galleries")
    .insert(body)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ gallery: data }, { status: 201 });
}