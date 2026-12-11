import { createClient } from "@/lib/supabase/server";
import type {
  Competition,
  Season,
  LeagueStanding,
  Team,
} from "@/lib/supabase/types";

export async function getCompetitions(): Promise<Competition[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("competitions")
    .select("*")
    .eq("is_active", true)
    .order("name", { ascending: true });

  /* if (error) {
    console.error("Error fetching competitions:", error);
    return [];
  } */

  return data || [];
}

export async function getActiveSeasons(): Promise<Season[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("seasons")
    .select("*")
    .order("start_date", { ascending: false });

  if (error) {
    console.error("Error fetching seasons:", error);
    return [];
  }

  return data || [];
}

export async function getCurrentSeason(): Promise<Season | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("seasons")
    .select("*")
    .eq("is_current", true)
    .single();

  if (error) {
    if (error.code !== "PGRST116") {
      console.error("Error fetching current season:", error);
    }
    return null;
  }

  return data;
}

export async function getLeagueStandings(
  competitionId: string,
  seasonId: string,
): Promise<(LeagueStanding & { team: Team })[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("league_standings")
    .select(
      `
      *,
      team:teams(*)
    `,
    )
    .eq("competition_id", competitionId)
    .eq("season_id", seasonId)
    .order("position", { ascending: true });

  /* if (error) {
    console.error("Error fetching league standings:", error);
    return [];
  } */

  return data || [];
}

export async function getLeagueStandingsForTeam(
  teamId: string,
  seasonId: string,
): Promise<LeagueStanding | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("league_standings")
    .select("*")
    .eq("team_id", teamId)
    .eq("season_id", seasonId)
    .single();

  if (error) {
    if (error.code !== "PGRST116") {
      console.error("Error fetching team standing:", error);
    }
    return null;
  }

  return data;
}
