import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const playerId = searchParams.get("playerId");
  const seasonId = searchParams.get("seasonId");
  const competitionId = searchParams.get("competitionId");

  let query = supabase
    .from("player_statistics")
    .select(`
      *,
      player:players(*),
      season:seasons(*),
      competition:competitions(*)
    `);

  if (playerId) {
    query = query.eq("player_id", playerId);
  }
  if (seasonId) {
    query = query.eq("season_id", seasonId);
  }
  if (competitionId) {
    query = query.eq("competition_id", competitionId);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ stats: data });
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
    .from("player_statistics")
    .insert(body)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ stat: data }, { status: 201 });
}