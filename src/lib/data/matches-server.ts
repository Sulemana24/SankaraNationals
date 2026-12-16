import { createClient } from "@/lib/supabase/server";
import type {
  Match,
  MatchEvent,
  Team,
  Competition,
  Season,
} from "@/lib/supabase/types";

export interface MatchWithRelations extends Match {
  competition: Competition;
  season: Season;
  home_team: Team;
  away_team: Team;
  match_events: MatchEvent[];
}

export async function getMatches(
  options: {
    status?: "upcoming" | "live" | "completed" | "postponed" | "cancelled";
    competitionId?: string;
    seasonId?: string;
    teamId?: string;
    limit?: number;
    offset?: number;
  } = {},
): Promise<Match[]> {
  const supabase = await createClient();

  let query = supabase
    .from("matches")
    .select("*")
    .order("match_date", { ascending: true });

  if (options.status) {
    query = query.eq("status", options.status);
  }
  if (options.competitionId) {
    query = query.eq("competition_id", options.competitionId);
  }
  if (options.seasonId) {
    query = query.eq("season_id", options.seasonId);
  }
  if (options.teamId) {
    query = query.or(
      `home_team_id.eq.${options.teamId},away_team_id.eq.${options.teamId}`,
    );
  }
  if (options.limit) {
    query = query.limit(options.limit);
  }
  if (options.offset) {
    query = query.range(
      options.offset,
      options.offset + (options.limit || 10) - 1,
    );
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching matches:", error);
    return [];
  }

  return data || [];
}

export async function getMatchesWithRelations(
  options: {
    status?: "upcoming" | "live" | "completed" | "postponed" | "cancelled";
    competitionId?: string;
    seasonId?: string;
    teamId?: string;
    limit?: number;
  } = {},
): Promise<MatchWithRelations[]> {
  const supabase = await createClient();

  let query = supabase
    .from("matches")
    .select(
      `
      *,
      competition:competitions(*),
      season:seasons(*),
      home_team:teams!matches_home_team_id_fkey(*),
      away_team:teams!matches_away_team_id_fkey(*),
      match_events(*)
    `,
    )
    .order("match_date", { ascending: true });

  if (options.status) {
    query = query.eq("status", options.status);
  }
  if (options.competitionId) {
    query = query.eq("competition_id", options.competitionId);
  }
  if (options.seasonId) {
    query = query.eq("season_id", options.seasonId);
  }
  if (options.teamId) {
    query = query.or(
      `home_team_id.eq.${options.teamId},away_team_id.eq.${options.teamId}`,
    );
  }
  if (options.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  return data || [];
}

export async function getUpcomingMatches(
  limit = 5,
): Promise<MatchWithRelations[]> {
  return getMatchesWithRelations({ status: "upcoming", limit });
}

export async function getRecentResults(
  limit = 5,
): Promise<MatchWithRelations[]> {
  return getMatchesWithRelations({ status: "completed", limit });
}

export async function getNextMatch(): Promise<MatchWithRelations | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("matches")
    .select(
      `
      *,
      competition:competitions(*),
      season:seasons(*),
      home_team:teams!matches_home_team_id_fkey(*),
      away_team:teams!matches_away_team_id_fkey(*)
    `,
    )
    .eq("status", "upcoming")
    .order("match_date", { ascending: true })
    .order("kickoff_time", { ascending: true })
    .limit(1)
    .single();

  /*  if (error) {
    if (error.code !== "PGRST116") {
      console.error("Error fetching next match:", error);
    }
    return null;
  } */

  return data;
}

export async function getLastMatch(): Promise<MatchWithRelations | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("matches")
    .select(
      `
      *,
      competition:competitions(*),
      season:seasons(*),
      home_team:teams!matches_home_team_id_fkey(*),
      away_team:teams!matches_away_team_id_fkey(*),
      match_events(*)
    `,
    )
    .eq("status", "completed")
    .order("match_date", { ascending: false })
    .limit(1)
    .single();

  /* if (error) {
    if (error.code !== "PGRST116") {
      console.error("Error fetching last match:", error);
    }
    return null;
  } */

  return data;
}

export async function getMatchById(
  id: string,
): Promise<MatchWithRelations | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("matches")
    .select(
      `
      *,
      competition:competitions(*),
      season:seasons(*),
      home_team:teams!matches_home_team_id_fkey(*),
      away_team:teams!matches_away_team_id_fkey(*),
      match_events(*, player:players(*))
    `,
    )
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching match:", error);
    return null;
  }

  return data;
}

export async function getMatchEvents(matchId: string): Promise<MatchEvent[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("match_events")
    .select("*")
    .eq("match_id", matchId)
    .order("minute", { ascending: true });

  if (error) {
    console.error("Error fetching match events:", error);
    return [];
  }

  return data || [];
}

export async function getFinishedMatches(
  limit = 10,
): Promise<MatchWithRelations[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("matches")
    .select(
      `
      *,
      competition:competitions(*),
      season:seasons(*),
      home_team:teams!matches_home_team_id_fkey(*),
      away_team:teams!matches_away_team_id_fkey(*)
    `,
    )
    .eq("status", "completed")
    .order("match_date", { ascending: false })
    .order("kickoff_time", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching finished matches:", error);
    return [];
  }

  return data || [];
}
