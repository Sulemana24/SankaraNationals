import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const competitionId = searchParams.get("competitionId");
  const seasonId = searchParams.get("seasonId");

  let query = supabase
    .from("league_standings")
    .select(`
      *,
      team:teams(*),
      competition:competitions(*),
      season:seasons(*)
    `)
    .order("position", { ascending: true });

  if (competitionId) {
    query = query.eq("competition_id", competitionId);
  }
  if (seasonId) {
    query = query.eq("season_id", seasonId);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ standings: data });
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
    .from("league_standings")
    .insert(body)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ standing: data }, { status: 201 });
}