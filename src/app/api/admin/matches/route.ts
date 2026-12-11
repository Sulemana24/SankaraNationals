import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const status = searchParams.get("status");
  const competitionId = searchParams.get("competitionId");
  const seasonId = searchParams.get("seasonId");
  const teamId = searchParams.get("teamId");
  const limit = searchParams.get("limit");
  const offset = searchParams.get("offset");

  let query = supabase
    .from("matches")
    .select(`
      *,
      competition:competitions(*),
      season:seasons(*),
      home_team:teams!matches_home_team_id_fkey(*),
      away_team:teams!matches_away_team_id_fkey(*),
      match_events(*)
    `)
    .order("match_date", { ascending: true });

  if (status) {
    query = query.eq("status", status);
  }
  if (competitionId) {
    query = query.eq("competition_id", competitionId);
  }
  if (seasonId) {
    query = query.eq("season_id", seasonId);
  }
  if (teamId) {
    query = query.or(`home_team_id.eq.${teamId},away_team_id.eq.${teamId}`);
  }
  if (limit) {
    query = query.limit(parseInt(limit));
  }
  if (offset) {
    query = query.range(parseInt(offset), parseInt(offset) + (parseInt(limit || "10")) - 1);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ matches: data });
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
    .from("matches")
    .insert(body)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ match: data }, { status: 201 });
}