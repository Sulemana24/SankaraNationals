"use client";

import { useSyncExternalStore } from "react";
import { initialMatches } from "@/lib/data/matches";
import type { Match, MatchStatus } from "@/lib/types/match";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara-admin-matches-v1";

const initialMatchState: Match[] = initialMatches.map((match) => ({
  ...match,
  events: match.events ?? [],
  homeLineup: match.homeLineup ?? [],
  awayLineup: match.awayLineup ?? [],
  assistantReferees: match.assistantReferees ?? [],
}));

type StoresSupabaseClient = NonNullable<
  ReturnType<typeof getStoresSupabaseClient>
>;

let matches: Match[] = initialMatchState;
let hydrated = false;
let hydrationPromise: Promise<void> | null = null;

const listeners = new Set<() => void>();
const readyListeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function emitReady() {
  readyListeners.forEach((listener) => listener());
}

function persist() {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(matches));
  } catch (error) {
    console.error("Unable to save matches:", error);
    window.alert(
      "Match changes could not be saved. Browser storage may be full.",
    );
  }
}

/**
 * Activity logging is performed only after a successful database operation.
 * A logging failure must never undo a successful match operation.
 */
async function logMatchActivity(
  supabase: StoresSupabaseClient,
  action: "created" | "updated" | "deleted",
  matchId: string,
  oldValues: Record<string, unknown> | null,
  newValues: Record<string, unknown> | null,
) {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("activity_logs").insert({
      user_id: user?.id ?? null,
      action,
      entity_type: "match",
      entity_id: matchId,
      old_values: oldValues,
      new_values: newValues,
    });

    if (error) {
      console.error("Failed to log match activity:", error);
    }
  } catch (error) {
    console.error("Match activity logging failed:", error);
  }
}

function toDisplayMatchStatus(status: string): MatchStatus {
  switch (status.toLowerCase()) {
    case "upcoming":
      return "Upcoming";
    case "live":
      return "Live";
    case "completed":
      return "Completed";
    case "postponed":
      return "Postponed";
    case "cancelled":
      return "Cancelled";
    default:
      return "Upcoming";
  }
}

/**
 * Load the initial match data once.
 * Concurrent callers share the same hydration promise.
 */
async function hydrate(): Promise<void> {
  if (typeof window === "undefined" || hydrated) return;

  if (hydrationPromise) {
    return hydrationPromise;
  }

  hydrationPromise = (async () => {
    if (isDemoMode()) {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);

        if (saved) {
          const parsed: unknown = JSON.parse(saved);

          if (
            Array.isArray(parsed) &&
            parsed.every(
              (item) =>
                item &&
                typeof item.id === "string" &&
                typeof item.homeTeam === "string" &&
                typeof item.awayTeam === "string",
            )
          ) {
            matches = parsed as Match[];
          }
        }
      } catch (error) {
        console.error("Unable to load saved matches:", error);
      }

      hydrated = true;
      emitChange();
      emitReady();
      return;
    }

    const supabase = getStoresSupabaseClient();

    if (!supabase) {
      hydrated = true;
      emitChange();
      emitReady();
      return;
    }

    try {
      const [
        { data: matchRows, error: matchError },
        { data: clubRows, error: clubError },
        { data: competitionRows, error: competitionError },
        { data: seasonRows, error: seasonError },
      ] = await Promise.all([
        supabase
          .from("matches")
          .select("*")
          .order("match_date", { ascending: true }),

        supabase.from("teams").select("id, name"),

        supabase.from("competitions").select("id, name"),

        supabase.from("seasons").select("id, name"),
      ]);

      if (matchError) throw matchError;
      if (clubError) throw clubError;
      if (competitionError) throw competitionError;
      if (seasonError) throw seasonError;

      const clubNames = new Map<string, string>(
        (clubRows ?? []).map((club: { id: string; name: string }) => [
          club.id,
          club.name,
        ]),
      );

      const competitionNames = new Map<string, string>(
        (competitionRows ?? []).map(
          (competition: { id: string; name: string }) => [
            competition.id,
            competition.name,
          ],
        ),
      );

      const seasonNames = new Map<string, string>(
        (seasonRows ?? []).map((season: { id: string; name: string }) => [
          season.id,
          season.name,
        ]),
      );

      matches = (matchRows ?? []).map((m: any) => ({
        id: m.id,

        // Preserve database IDs for relationships and updates.
        competition: m.competition_id,
        season: m.season_id,
        homeClubId: m.home_team_id,
        awayClubId: m.away_team_id,

        // Display readable names instead of UUIDs.
        competitionName:
          competitionNames.get(m.competition_id) ?? "Unknown competition",

        seasonName: seasonNames.get(m.season_id) ?? "Unknown season",

        homeTeam: clubNames.get(m.home_team_id) ?? "Unknown club",

        awayTeam: clubNames.get(m.away_team_id) ?? "Unknown club",

        round: m.round ?? "",
        matchDate: m.match_date,
        kickoffTime: m.kickoff_time,
        venue: m.venue ?? "",
        venueType: "Home",
        city: m.city ?? "",
        status: toDisplayMatchStatus(m.status),
        homeScore: m.home_score ?? undefined,
        awayScore: m.away_score ?? undefined,
        attendance: m.attendance ?? undefined,
        referee: m.referee ?? undefined,
        matchReport: m.match_report ?? undefined,
        highlightsUrl: m.highlights_url ?? undefined,
        events: [],
        homeLineup: [],
        awayLineup: [],
        assistantReferees: [],
        createdAt: m.created_at,
        updatedAt: m.updated_at,
      }));
    } catch (error) {
      console.error("Failed to load matches from Supabase:", error);
    }

    hydrated = true;
    emitChange();
    emitReady();
  })();

  try {
    await hydrationPromise;
  } finally {
    hydrationPromise = null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  void hydrate();

  return () => {
    listeners.delete(listener);
  };
}

function subscribeReady(listener: () => void) {
  readyListeners.add(listener);
  void hydrate();

  return () => {
    readyListeners.delete(listener);
  };
}

function getSnapshot() {
  return matches;
}

function getServerSnapshot() {
  return initialMatchState;
}

function getReadySnapshot() {
  return hydrated;
}

function getServerReadySnapshot() {
  return false;
}

export function useMatches() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useMatchStoreReady() {
  return useSyncExternalStore(
    subscribeReady,
    getReadySnapshot,
    getServerReadySnapshot,
  );
}

export function getMatchById(id: string) {
  void hydrate();
  return matches.find((match) => match.id === id);
}

/**
 * Create a match.
 */
export async function addMatch(match: Match): Promise<{
  success: boolean;
  message: string;
  match?: Match;
}> {
  await hydrate();

  // Demo mode: persist locally.
  if (isDemoMode()) {
    const now = new Date().toISOString();

    const savedMatch: Match = {
      ...match,
      id: match.id || crypto.randomUUID(),
      createdAt: match.createdAt || now,
      updatedAt: now,
    };

    matches = [...matches, savedMatch];
    persist();
    emitChange();

    return {
      success: true,
      message: "Match created successfully.",
      match: savedMatch,
    };
  }

  const supabase = getStoresSupabaseClient();

  if (!supabase) {
    return {
      success: false,
      message: "Unable to connect to the database.",
    };
  }

  if (
    !match.competition ||
    !match.season ||
    !match.homeClubId ||
    !match.awayClubId
  ) {
    return {
      success: false,
      message:
        "A registered competition, season, home club and away club are required.",
    };
  }

  try {
    const { data, error } = await supabase
      .from("matches")
      .insert({
        competition_id: match.competition,
        season_id: match.season,
        home_team_id: match.homeClubId,
        away_team_id: match.awayClubId,
        match_date: match.matchDate,
        kickoff_time: match.kickoffTime,
        venue: match.venue || null,
        status: match.status.toLowerCase(),
        home_score: match.homeScore ?? null,
        away_score: match.awayScore ?? null,
        referee: match.referee ?? null,
        attendance: match.attendance ?? null,
        match_report: match.matchReport ?? null,
        highlights_url: match.highlightsUrl ?? null,
      })
      .select()
      .single();

    if (error) {
      console.error("Failed to create match:", error);

      return {
        success: false,
        message: error.message || "Failed to save the match.",
      };
    }

    if (!data) {
      return {
        success: false,
        message: "The match was not returned after saving.",
      };
    }

    const savedMatch: Match = {
      ...match,
      id: data.id,
      homeClubId: data.home_team_id,
      awayClubId: data.away_team_id,
      createdAt: data.created_at ?? match.createdAt,
      updatedAt: data.updated_at ?? match.updatedAt,
    };

    await logMatchActivity(supabase, "created", data.id, null, {
      competition_id: match.competition,
      season_id: match.season,
      home_team_id: match.homeClubId,
      away_team_id: match.awayClubId,
      home_team: match.homeTeam,
      away_team: match.awayTeam,
      match_date: match.matchDate,
      kickoff_time: match.kickoffTime,
      venue: match.venue,
      status: match.status,
    });

    // Update local state only after Supabase confirms success.
    matches = [...matches, savedMatch];
    persist();
    emitChange();

    return {
      success: true,
      message: "Match created successfully.",
      match: savedMatch,
    };
  } catch (error) {
    console.error("Unexpected error creating match:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while creating the match.",
    };
  }
}

/**
 * Update a match.
 * Supabase must confirm the update before local state changes.
 */
export async function updateMatch(updatedMatch: Match): Promise<{
  success: boolean;
  message: string;
  match?: Match;
}> {
  await hydrate();

  const oldMatch = matches.find((item) => item.id === updatedMatch.id);

  if (!oldMatch) {
    return {
      success: false,
      message: "Match could not be found.",
    };
  }

  // Demo mode.
  if (isDemoMode()) {
    const savedMatch: Match = {
      ...updatedMatch,
      updatedAt: new Date().toISOString(),
    };

    matches = matches.map((item) =>
      item.id === savedMatch.id ? savedMatch : item,
    );

    persist();
    emitChange();

    return {
      success: true,
      message: "Match updated successfully.",
      match: savedMatch,
    };
  }

  const supabase = getStoresSupabaseClient();

  if (!supabase) {
    return {
      success: false,
      message: "Unable to connect to the database.",
    };
  }

  if (
    !updatedMatch.competition ||
    !updatedMatch.season ||
    !updatedMatch.homeClubId ||
    !updatedMatch.awayClubId
  ) {
    return {
      success: false,
      message:
        "A registered competition, season, home club and away club are required.",
    };
  }

  try {
    const { data, error } = await supabase
      .from("matches")
      .update({
        competition_id: updatedMatch.competition,
        season_id: updatedMatch.season,
        home_team_id: updatedMatch.homeClubId,
        away_team_id: updatedMatch.awayClubId,
        match_date: updatedMatch.matchDate,
        kickoff_time: updatedMatch.kickoffTime,
        venue: updatedMatch.venue || null,
        status: updatedMatch.status.toLowerCase(),
        home_score: updatedMatch.homeScore ?? null,
        away_score: updatedMatch.awayScore ?? null,
        referee: updatedMatch.referee ?? null,
        attendance: updatedMatch.attendance ?? null,
        match_report: updatedMatch.matchReport ?? null,
        highlights_url: updatedMatch.highlightsUrl ?? null,
      })
      .eq("id", updatedMatch.id)
      .select()
      .single();

    if (error) {
      console.error("Failed to update match:", error);

      return {
        success: false,
        message: error.message || "Failed to update the match.",
      };
    }

    if (!data) {
      return {
        success: false,
        message: "The updated match was not returned.",
      };
    }

    const savedMatch: Match = {
      ...updatedMatch,
      homeClubId: data.home_team_id,
      awayClubId: data.away_team_id,
      createdAt: data.created_at ?? updatedMatch.createdAt,
      updatedAt: data.updated_at ?? updatedMatch.updatedAt,
    };

    await logMatchActivity(
      supabase,
      "updated",
      updatedMatch.id,
      {
        competition_id: oldMatch.competition,
        season_id: oldMatch.season,
        home_team_id: oldMatch.homeClubId,
        away_team_id: oldMatch.awayClubId,
        match_date: oldMatch.matchDate,
        kickoff_time: oldMatch.kickoffTime,
        venue: oldMatch.venue,
        status: oldMatch.status,
        home_score: oldMatch.homeScore ?? null,
        away_score: oldMatch.awayScore ?? null,
      },
      {
        competition_id: updatedMatch.competition,
        season_id: updatedMatch.season,
        home_team_id: updatedMatch.homeClubId,
        away_team_id: updatedMatch.awayClubId,
        match_date: updatedMatch.matchDate,
        kickoff_time: updatedMatch.kickoffTime,
        venue: updatedMatch.venue,
        status: updatedMatch.status,
        home_score: updatedMatch.homeScore ?? null,
        away_score: updatedMatch.awayScore ?? null,
      },
    );

    // Update local state only after the database update succeeds.
    matches = matches.map((item) =>
      item.id === savedMatch.id ? savedMatch : item,
    );

    persist();
    emitChange();

    return {
      success: true,
      message: "Match updated successfully.",
      match: savedMatch,
    };
  } catch (error) {
    console.error("Unexpected error updating match:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while updating the match.",
    };
  }
}

/**
 * Delete a match.
 * Local state is changed only after Supabase confirms deletion.
 */
export async function deleteMatch(id: string): Promise<{
  success: boolean;
  message: string;
}> {
  await hydrate();

  const oldMatch = matches.find((match) => match.id === id);

  if (!oldMatch) {
    return {
      success: false,
      message: "Match could not be found.",
    };
  }

  // Demo mode.
  if (isDemoMode()) {
    matches = matches.filter((match) => match.id !== id);
    persist();
    emitChange();

    return {
      success: true,
      message: "Match deleted successfully.",
    };
  }

  const supabase = getStoresSupabaseClient();

  if (!supabase) {
    return {
      success: false,
      message: "Unable to connect to the database.",
    };
  }

  try {
    const { data, error } = await supabase
      .from("matches")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("Failed to delete match:", error);

      return {
        success: false,
        message: error.message || "Failed to delete the match.",
      };
    }

    if (!data) {
      return {
        success: false,
        message: "The match was not deleted. It may no longer exist.",
      };
    }

    await logMatchActivity(
      supabase,
      "deleted",
      id,
      {
        competition: oldMatch.competition,
        season: oldMatch.season,
        home_team: oldMatch.homeTeam,
        away_team: oldMatch.awayTeam,
        match_date: oldMatch.matchDate,
        kickoff_time: oldMatch.kickoffTime,
        venue: oldMatch.venue,
        status: oldMatch.status,
        home_score: oldMatch.homeScore ?? null,
        away_score: oldMatch.awayScore ?? null,
      },
      null,
    );

    // Remove locally only after confirmed database deletion.
    matches = matches.filter((match) => match.id !== id);
    persist();
    emitChange();

    return {
      success: true,
      message: "Match deleted successfully.",
    };
  } catch (error) {
    console.error("Unexpected error deleting match:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while deleting the match.",
    };
  }
}

export async function updateMatchStatus(id: string, status: MatchStatus) {
  await hydrate();

  const match = matches.find((item) => item.id === id);

  if (!match) {
    return {
      success: false,
      message: "Match not found.",
    };
  }

  return updateMatch({ ...match, status });
}

export async function updateMatchScore(
  id: string,
  homeScore: number,
  awayScore: number,
  status: MatchStatus = "Completed",
) {
  await hydrate();

  const match = matches.find((item) => item.id === id);

  if (!match) {
    return {
      success: false,
      message: "Match not found.",
    };
  }

  return updateMatch({
    ...match,
    homeScore,
    awayScore,
    status,
  });
}

export function resetMatchDemoData() {
  matches = initialMatchState.map((match) => ({ ...match }));
  hydrated = true;
  hydrationPromise = null;
  persist();
  emitChange();
  emitReady();
}
