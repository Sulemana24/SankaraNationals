"use client";

import { useSyncExternalStore } from "react";
import { initialMatches } from "@/lib/data/matches";
import type { Match, MatchStatus } from "@/lib/types/match";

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

function hydrate() {
  if (hydrated || typeof window === "undefined") return;

  hydrated = true;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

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

  emitReady();
  emitChange();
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

function createMatchId() {
  return `MAT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function addMatch(match: Match) {
  hydrate();

  const duplicate = matches.some((item) => item.id === match.id);

  if (duplicate) {
    return {
      success: false,
      message: "A match with this ID already exists.",
    };
  }

  const newMatch: Match = {
    ...match,
    id: match.id || createMatchId(),
    events: match.events ?? [],
    homeLineup: match.homeLineup ?? [],
    awayLineup: match.awayLineup ?? [],
    assistantReferees: match.assistantReferees ?? [],
    createdAt: match.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  matches = [...matches, newMatch];
  persist();
  emitChange();

  return {
    success: true,
    message: "Match created successfully.",
    match: newMatch,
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
    item.id === updatedMatch.id
      ? {
          ...updatedMatch,
          updatedAt: new Date().toISOString(),
        }
      : item,
  );

  persist();
  emitChange();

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

  return {
    success: true,
    message: "Match deleted successfully.",
  };
}

export function updateMatchStatus(id: string, status: MatchStatus) {
  hydrate();

  const match = matches.find((item) => item.id === id);

  if (!match) {
    return {
      success: false,
      message: "Match could not be found.",
    };
  }

  return updateMatch({
    ...match,
    status,
  });
}

export function updateMatchScore(
  id: string,
  homeScore: number,
  awayScore: number,
) {
  hydrate();

  const match = matches.find((item) => item.id === id);

  if (!match) {
    return {
      success: false,
      message: "Match could not be found.",
    };
  }

  if (
    !Number.isInteger(homeScore) ||
    !Number.isInteger(awayScore) ||
    homeScore < 0 ||
    awayScore < 0
  ) {
    return {
      success: false,
      message: "Scores must be non-negative whole numbers.",
    };
  }

  return updateMatch({
    ...match,
    homeScore,
    awayScore,
  });
}

export function resetMatchDemoData() {
  matches = initialMatchState;
  hydrated = true;
  persist();
  emitReady();
  emitChange();
}
