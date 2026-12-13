"use client";

import { useSyncExternalStore } from "react";
import { initialMatches } from "@/lib/data/matches";
import type { Match, MatchStatus, MatchEvent, MatchLineupPlayer } from "@/lib/types/match";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara-admin-matches-v1";

const initialMatchState: Match[] = initialMatches.map((match) => ({
  ...match,
  events: match.events ?? [],
  homeLineup: match.homeLineup ?? [],
  awayLineup: match.awayLineup ?? [],
  assistantReferees: match.assistantReferees ?? [],
}));

let matches: Match[] = initialMatchState;
let hydrated = false;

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

async function hydrate() {
  if (hydrated || typeof window === "undefined") return;

  hydrated = true;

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
    emitChange();
    emitReady();
    return;
  }

  const supabase = getStoresSupabaseClient();
  if (!supabase) {
    emitChange();
    emitReady();
    return;
  }

  try {
    const { data, error } = await supabase
      .from("matches")
      .select("*")
      .order("match_date", { ascending: true });

    if (!error && data) {
      matches = data.map((m: any) => ({
        id: m.id,
        competition: m.competition_id,
        season: m.season_id,
        round: m.round ?? "",
        homeTeam: m.home_team_id,
        awayTeam: m.away_team_id,
        matchDate: m.match_date,
        kickoffTime: m.kickoff_time,
        venue: m.venue ?? "",
        venueType: "Home",
        city: m.city ?? "",
        status: m.status,
        homeScore: m.home_score ?? undefined,
        awayScore: m.away_score ?? undefined,
        attendance: m.attendance ?? undefined,
        referee: m.referee ?? undefined,
        matchReport: m.match_report ?? undefined,
        highlightsUrl: m.highlights_url ?? undefined,
        events: [],
        createdAt: m.created_at,
        updatedAt: m.updated_at,
      }));
    }
  } catch (error) {
    console.error("Failed to load matches from Supabase:", error);
  }

  emitChange();
  emitReady();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  hydrate();

  return () => {
    listeners.delete(listener);
  };
}

function subscribeReady(listener: () => void) {
  readyListeners.add(listener);
  hydrate();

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
  hydrate();
  return matches.find((match) => match.id === id);
}

// Synchronous API for UI - fires Supabase sync in background
export function addMatch(match: Match) {
  hydrate();

  matches = [...matches, match];
  persist();
  emitChange();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("matches")
        .insert({
          competition_id: match.competition,
          season_id: match.season,
          home_team_id: match.homeTeam,
          away_team_id: match.awayTeam,
          match_date: match.matchDate,
          kickoff_time: match.kickoffTime,
          venue: match.venue,
          status: match.status,
          home_score: match.homeScore ?? null,
          away_score: match.awayScore ?? null,
          referee: match.referee ?? null,
          attendance: match.attendance ?? null,
          match_report: match.matchReport ?? null,
          highlights_url: match.highlightsUrl ?? null,
        })
        .select()
        .single()
        .then(({ data, error }: { data: any; error: any }) => {
          if (!error && data) {
            matches = matches.map((m) => (m.id === match.id ? { ...match, id: data.id } : m));
            persist();
            emitChange();
          }
        });
    }
  }

  return {
    success: true,
    message: "Match created successfully.",
    match,
  };
}

export function updateMatch(updatedMatch: Match) {
  hydrate();

  const exists = matches.some((item) => item.id === updatedMatch.id);

  if (!exists) {
    return {
      success: false,
      message: "Match could not be found.",
    };
  }

  matches = matches.map((item) =>
    item.id === updatedMatch.id ? updatedMatch : item,
  );

  persist();
  emitChange();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("matches")
        .update({
          competition_id: updatedMatch.competition,
          season_id: updatedMatch.season,
          home_team_id: updatedMatch.homeTeam,
          away_team_id: updatedMatch.awayTeam,
          match_date: updatedMatch.matchDate,
          kickoff_time: updatedMatch.kickoffTime,
          venue: updatedMatch.venue,
          status: updatedMatch.status,
          home_score: updatedMatch.homeScore ?? null,
          away_score: updatedMatch.awayScore ?? null,
          referee: updatedMatch.referee ?? null,
          attendance: updatedMatch.attendance ?? null,
          match_report: updatedMatch.matchReport ?? null,
          highlights_url: updatedMatch.highlightsUrl ?? null,
        })
        .eq("id", updatedMatch.id)
        .then(({ error }: { error: any }) => {
          if (error) {
            console.error("Failed to sync match update to Supabase:", error);
          }
        });
    }
  }

  return {
    success: true,
    message: "Match updated successfully.",
  };
}

export function deleteMatch(id: string) {
  hydrate();

  if (!matches.some((match) => match.id === id)) {
    return {
      success: false,
      message: "Match could not be found.",
    };
  }

  matches = matches.filter((match) => match.id !== id);
  persist();
  emitChange();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase.from("matches").delete().eq("id", id).then(({ error }: { error: any }) => {
        if (error) {
          console.error("Failed to sync match delete to Supabase:", error);
        }
      });
    }
  }

  return {
    success: true,
    message: "Match deleted successfully.",
  };
}

export function updateMatchStatus(id: string, status: MatchStatus) {
  const match = matches.find((m) => m.id === id);
  if (!match) return { success: false, message: "Match not found" };

  return updateMatch({ ...match, status });
}

export function updateMatchScore(
  id: string,
  homeScore: number,
  awayScore: number,
  status: MatchStatus = "Completed"
) {
  const match = matches.find((m) => m.id === id);
  if (!match) return { success: false, message: "Match not found" };

  return updateMatch({ ...match, homeScore, awayScore, status });
}

export function resetMatchDemoData() {
  matches = initialMatchState.map((m) => ({ ...m }));
  hydrated = true;
  persist();
  emitChange();
  emitReady();
}