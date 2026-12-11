import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const matchId = searchParams.get("matchId");
  const playerId = searchParams.get("playerId");
  const teamId = searchParams.get("teamId");

  let query = supabase
    .from("match_events")
    .select(`
      *,
      player:players(*),
      team:teams(*)
    `)
    .order("minute", { ascending: true });

  if (matchId) {
    query = query.eq("match_id", matchId);
  }
  if (playerId) {
    query = query.eq("player_id", playerId);
  }
  if (teamId) {
    query = query.eq("team_id", teamId);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ events: data });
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
    .from("match_events")
    .insert(body)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ event: data }, { status: 201 });
}