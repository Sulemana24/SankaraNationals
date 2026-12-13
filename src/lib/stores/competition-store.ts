"use client";

import { useSyncExternalStore } from "react";
import { initialCompetitions } from "@/lib/data/competitions";
import type {
  Competition,
  CompetitionSeason,
  CompetitionStatus,
  SeasonStatus,
} from "@/lib/types/competition";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara-admin-competitions-v1";

const initialCompetitionState: Competition[] = initialCompetitions.map(
  (competition) => ({
    ...competition,
    seasons: competition.seasons.map((season) => ({
      ...season,
      participatingClubIds: [...season.participatingClubIds],
    })),
  }),
);

let competitions: Competition[] = initialCompetitionState;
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(competitions));
  } catch (error) {
    console.error("Unable to save competitions:", error);
    window.alert(
      "Competition changes could not be saved. Browser storage may be full.",
    );
  }
}

function isValidCompetition(value: unknown): value is Competition {
  if (!value || typeof value !== "object") return false;

  const item = value as Competition;

  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.shortName === "string" &&
    Array.isArray(item.seasons) &&
    item.seasons.every(
      (season) =>
        season &&
        typeof season.id === "string" &&
        typeof season.name === "string" &&
        Array.isArray(season.participatingClubIds),
    )
  );
}

async function hydrate() {
  if (hydrated || typeof window === "undefined") return;

  hydrated = true;

  if (isDemoMode()) {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every(isValidCompetition)) {
          competitions = parsed;
        }
      }
    } catch (error) {
      console.error("Unable to load saved competitions:", error);
    }
    emitReady();
    emitChange();
    return;
  }

  const supabase = getStoresSupabaseClient();
  if (!supabase) {
    emitReady();
    emitChange();
    return;
  }

  try {
    const { data, error } = await supabase
      .from("competitions")
      .select("*")
      .order("name", { ascending: true });

    if (!error && data) {
      const { data: seasonsData, error: seasonsError } = await supabase
        .from("seasons")
        .select("*")
        .order("start_date", { ascending: false });

      if (!seasonsError && seasonsData) {
        competitions = data.map((c: any) => ({
          id: c.id,
          name: c.name,
          shortName: c.short_name,
          type: c.type,
          country: c.country,
          logoUrl: c.logo_url ?? "",
          isActive: c.is_active,
          createdAt: c.created_at,
          updatedAt: c.updated_at,
          seasons: seasonsData
            .filter((s: { competition_id: string }) => s.competition_id === c.id)
            .map((s: { id: string; name: string; start_date: string; end_date: string; is_current: string; created_at: string; updated_at: string }) => ({
              id: s.id,
              name: s.name,
              startDate: s.start_date,
              endDate: s.end_date,
              isCurrent: s.is_current,
              createdAt: s.created_at,
              updatedAt: s.updated_at,
              participatingClubIds: [],
            })),
          currentSeasonId: seasonsData.find((s: any) => s.competition_id === c.id && s.is_current)?.id ?? "",
        }));
      } else {
        competitions = data.map((c: any) => ({
          id: c.id,
          name: c.name,
          shortName: c.short_name,
          type: c.type,
          country: c.country,
          logoUrl: c.logo_url ?? "",
          isActive: c.is_active,
          createdAt: c.created_at,
          updatedAt: c.updated_at,
          seasons: [],
          currentSeasonId: "",
        }));
      }
    }
  } catch (error) {
    console.error("Failed to load competitions from Supabase:", error);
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
  return competitions;
}

function getServerSnapshot() {
  return initialCompetitionState;
}

function getReadySnapshot() {
  return hydrated;
}

function getServerReadySnapshot() {
  return false;
}

export function useCompetitions() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useCompetitionStoreReady() {
  return useSyncExternalStore(
    subscribeReady,
    getReadySnapshot,
    getServerReadySnapshot,
  );
}

// --------------------------------------------------
// ID GENERATORS
// --------------------------------------------------

function createCompetitionId() {
  return `COMP-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function createSeasonId() {
  return `SEASON-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// --------------------------------------------------
// GETTERS
// --------------------------------------------------

export function getCompetitionById(id: string) {
  hydrate();
  return competitions.find((competition) => competition.id === id);
}

export function getSeasonById(competitionId: string, seasonId: string) {
  hydrate();

  const competition = competitions.find((item) => item.id === competitionId);

  return competition?.seasons.find((season) => season.id === seasonId);
}

// --------------------------------------------------
// COMPETITION CRUD
// --------------------------------------------------

// Synchronous API for UI - fires Supabase sync in background
export function addCompetition(competition: Competition) {
  hydrate();

  if (!competition.name.trim()) {
    return {
      success: false as const,
      message: "Competition name is required.",
    };
  }

  const duplicate = competitions.some(
    (item) =>
      item.name.trim().toLowerCase() ===
        competition.name.trim().toLowerCase() && item.id !== competition.id,
  );

  if (duplicate) {
    return {
      success: false as const,
      message: "A competition with this name already exists.",
    };
  }

  const newCompetition: Competition = {
    ...competition,
    id: competition.id || createCompetitionId(),
    name: competition.name.trim(),
    shortName: competition.shortName.trim(),
    seasons: (competition.seasons ?? []).map((season) => ({
      ...season,
      participatingClubIds: [...new Set(season.participatingClubIds ?? [])],
    })),
    createdAt: competition.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (competitions.some((item) => item.id === newCompetition.id)) {
    return {
      success: false as const,
      message: "A competition with this ID already exists.",
    };
  }

  competitions = [...competitions, newCompetition];
  persist();
  emitChange();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("competitions")
        .insert({
          name: newCompetition.name,
          short_name: newCompetition.shortName,
          type: newCompetition.type,
          country: newCompetition.country,
          logo_url: newCompetition.logoUrl ?? null,
          is_active: newCompetition.isActive,
        })
        .select()
        .single()
        .then(({ data, error }: { data: any; error: any }) => {
          if (!error && data) {
            const savedCompetition = { ...newCompetition, id: data.id };
            competitions = competitions.map((c) =>
              c.id === newCompetition.id ? savedCompetition : c
            );
            persist();
            emitChange();
          }
        });
    }
  }

  return {
    success: true as const,
    message: "Competition created successfully.",
    competition: newCompetition,
  };
}

export function updateCompetition(updatedCompetition: Competition) {
  hydrate();

  const existing = competitions.find(
    (item) => item.id === updatedCompetition.id,
  );

  if (!existing) {
    return {
      success: false,
      message: "Competition could not be found.",
    };
  }

  const duplicate = competitions.some(
    (item) =>
      item.id !== updatedCompetition.id &&
      item.name.trim().toLowerCase() ===
        updatedCompetition.name.trim().toLowerCase(),
  );

  if (duplicate) {
    return {
      success: false,
      message: "Another competition already uses this name.",
    };
  }

  const updated = {
    ...updatedCompetition,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  competitions = competitions.map((item) =>
    item.id === updatedCompetition.id ? updated : item,
  );

  persist();
  emitChange();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("competitions")
        .update({
          name: updatedCompetition.name,
          short_name: updatedCompetition.shortName,
          type: updatedCompetition.type,
          country: updatedCompetition.country,
          logo_url: updatedCompetition.logoUrl ?? null,
          is_active: updatedCompetition.isActive,
        })
        .eq("id", updatedCompetition.id)
        .then(({ error }: { error: any }) => {
          if (error) {
            console.error("Failed to sync competition update to Supabase:", error);
          }
        });
    }
  }

  return {
    success: true,
    message: "Competition updated successfully.",
  };
}

export function deleteCompetition(id: string) {
  hydrate();

  if (!competitions.some((item) => item.id === id)) {
    return {
      success: false,
      message: "Competition could not be found.",
    };
  }

  competitions = competitions.filter((competition) => competition.id !== id);
  persist();
  emitChange();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase.from("competitions").delete().eq("id", id).then(({ error }: { error: any }) => {
        if (error) {
          console.error("Failed to sync competition delete to Supabase:", error);
        }
      });
    }
  }

  return {
    success: true,
    message: "Competition deleted successfully.",
  };
}

export function updateCompetitionStatus(id: string, status: CompetitionStatus) {
  hydrate();

  const competition = competitions.find((item) => item.id === id);

  if (!competition) {
    return {
      success: false,
      message: "Competition could not be found.",
    };
  }

  return updateCompetition({
    ...competition,
    status,
  });
}

// --------------------------------------------------
// SEASON MANAGEMENT
// --------------------------------------------------

export function addCompetitionSeason(
  competitionId: string,
  season: CompetitionSeason,
) {
  hydrate();

  const competition = competitions.find((item) => item.id === competitionId);

  if (!competition) {
    return {
      success: false,
      message: "Competition could not be found.",
    };
  }

  if (!season.name.trim()) {
    return {
      success: false,
      message: "Season name is required.",
    };
  }

  const duplicate = competition.seasons.some(
    (item) =>
      item.name.trim().toLowerCase() === season.name.trim().toLowerCase(),
  );

  if (duplicate) {
    return {
      success: false,
      message: "This season already exists for the competition.",
    };
  }

  const newSeason: CompetitionSeason = {
    ...season,
    id: season.id || createSeasonId(),
    name: season.name.trim(),
    participatingClubIds: [...new Set(season.participatingClubIds ?? [])],
  };

  if (competition.seasons.some((item) => item.id === newSeason.id)) {
    return {
      success: false,
      message: "A season with this ID already exists.",
    };
  }

  const updatedCompetition: Competition = {
    ...competition,
    seasons: [...competition.seasons, newSeason],
    currentSeasonId: competition.currentSeasonId || newSeason.id,
    updatedAt: new Date().toISOString(),
  };

  competitions = competitions.map((item) =>
    item.id === competitionId ? updatedCompetition : item,
  );

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("seasons")
        .insert({
          competition_id: competitionId,
          name: newSeason.name,
          start_date: newSeason.startDate,
          end_date: newSeason.endDate,
          is_current: competition.currentSeasonId === newSeason.id,
        })
        .then(({ data, error }: { data: any; error: any }) => {
          if (!error && data) {
            // Update local state with synced ID
            const savedSeason = { ...newSeason, id: data.id };
            competitions = competitions.map((c) =>
              c.id === competitionId
                ? {
                    ...c,
                    seasons: c.seasons.map((s) =>
                      s.id === newSeason.id ? savedSeason : s
                    ),
                  }
                : c
            );
            persist();
            emitChange();
          }
        });
    }
  }

  persist();
  emitChange();

  return {
    success: true,
    message: "Season added successfully.",
    season: newSeason,
  };
}

export function updateCompetitionSeason(
  competitionId: string,
  updatedSeason: CompetitionSeason,
) {
  hydrate();

  const competition = competitions.find((item) => item.id === competitionId);

  if (!competition) {
    return {
      success: false,
      message: "Competition could not be found.",
    };
  }

  const exists = competition.seasons.some(
    (season) => season.id === updatedSeason.id,
  );

  if (!exists) {
    return {
      success: false,
      message: "Season could not be found.",
    };
  }

  const duplicateName = competition.seasons.some(
    (season) =>
      season.id !== updatedSeason.id &&
      season.name.trim().toLowerCase() ===
        updatedSeason.name.trim().toLowerCase(),
  );

  if (duplicateName) {
    return {
      success: false,
      message: "Another season already uses this name.",
    };
  }

  const updatedCompetition = {
    ...competition,
    seasons: competition.seasons.map((season) =>
      season.id === updatedSeason.id
        ? {
            ...updatedSeason,
            participatingClubIds: [
              ...new Set(updatedSeason.participatingClubIds),
            ],
          }
        : season,
    ),
    updatedAt: new Date().toISOString(),
  };

  competitions = competitions.map((item) =>
    item.id === competitionId ? updatedCompetition : item,
  );

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("seasons")
        .update({
          name: updatedSeason.name,
          start_date: updatedSeason.startDate,
          end_date: updatedSeason.endDate,
          is_current: competition.currentSeasonId === updatedSeason.id,
        })
        .eq("id", updatedSeason.id)
        .then(({ error }: { error: any }) => {
          if (error) {
            console.error("Failed to sync season update to Supabase:", error);
          }
        });
    }
  }

  persist();
  emitChange();

  return {
    success: true,
    message: "Season updated successfully.",
  };
}

export function deleteCompetitionSeason(
  competitionId: string,
  seasonId: string,
) {
  hydrate();

  const competition = competitions.find((item) => item.id === competitionId);

  if (!competition) {
    return {
      success: false,
      message: "Competition could not be found.",
    };
  }

  if (!competition.seasons.some((season) => season.id === seasonId)) {
    return {
      success: false,
      message: "Season could not be found.",
    };
  }

  const remainingSeasons = competition.seasons.filter(
    (season) => season.id !== seasonId,
  );

  const updatedCompetition = {
    ...competition,
    seasons: remainingSeasons,
    currentSeasonId:
      competition.currentSeasonId === seasonId
        ? remainingSeasons[0]?.id
        : competition.currentSeasonId,
    updatedAt: new Date().toISOString(),
  };

  competitions = competitions.map((item) =>
    item.id === competitionId ? updatedCompetition : item,
  );

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase.from("seasons").delete().eq("id", seasonId).then(({ error }: { error: any }) => {
        if (error) {
          console.error("Failed to sync season delete to Supabase:", error);
        }
      });
    }
  }

  persist();
  emitChange();

  return {
    success: true,
    message: "Season deleted successfully.",
  };
}

export function setCurrentCompetitionSeason(
  competitionId: string,
  seasonId: string,
) {
  hydrate();

  const competition = competitions.find((item) => item.id === competitionId);

  if (!competition) {
    return {
      success: false,
      message: "Competition could not be found.",
    };
  }

  if (!competition.seasons.some((season) => season.id === seasonId)) {
    return {
      success: false,
      message: "Season could not be found.",
    };
  }

  competitions = competitions.map((item) =>
    item.id === competitionId
      ? {
          ...item,
          currentSeasonId: seasonId,
          updatedAt: new Date().toISOString(),
        }
      : item,
  );

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("seasons")
        .update({ is_current: false })
        .eq("competition_id", competitionId)
        .then(() => {
          supabase
            .from("seasons")
            .update({ is_current: true })
            .eq("id", seasonId)
            .then(({ error }: { error: any }) => {
              if (error) {
                console.error("Failed to sync current season to Supabase:", error);
              }
            });
        });
    }
  }

  persist();
  emitChange();

  return {
    success: true,
    message: "Current season updated successfully.",
  };
}

export function updateSeasonStatus(
  competitionId: string,
  seasonId: string,
  status: SeasonStatus,
) {
  hydrate();

  const competition = competitions.find((item) => item.id === competitionId);

  if (!competition) {
    return {
      success: false,
      message: "Competition could not be found.",
    };
  }

  const season = competition.seasons.find((item) => item.id === seasonId);

  if (!season) {
    return {
      success: false,
      message: "Season could not be found.",
    };
  }

  return updateCompetitionSeason(competitionId, {
    ...season,
    status,
  });
}

// --------------------------------------------------
// PARTICIPATING CLUBS
// --------------------------------------------------

export function addParticipatingClub(
  competitionId: string,
  seasonId: string,
  clubId: string,
) {
  hydrate();

  const competition = competitions.find((item) => item.id === competitionId);

  if (!competition) {
    return {
      success: false,
      message: "Competition could not be found.",
    };
  }

  const season = competition.seasons.find((item) => item.id === seasonId);

  if (!season) {
    return {
      success: false,
      message: "Season could not be found.",
    };
  }

  if (season.participatingClubIds.includes(clubId)) {
    return {
      success: false,
      message: "This club is already participating.",
    };
  }

  const updatedSeason: CompetitionSeason = {
    ...season,
    participatingClubIds: [...season.participatingClubIds, clubId],
  };

  return updateCompetitionSeason(competitionId, updatedSeason);
}

export function removeParticipatingClub(
  competitionId: string,
  seasonId: string,
  clubId: string,
) {
  hydrate();

  const competition = competitions.find((item) => item.id === competitionId);

  if (!competition) {
    return {
      success: false,
      message: "Competition could not be found.",
    };
  }

  const season = competition.seasons.find((item) => item.id === seasonId);

  if (!season) {
    return {
      success: false,
      message: "Season could not be found.",
    };
  }

  if (!season.participatingClubIds.includes(clubId)) {
    return {
      success: false,
      message: "This club is not participating.",
    };
  }

  const updatedSeason: CompetitionSeason = {
    ...season,
    participatingClubIds: season.participatingClubIds.filter(
      (id) => id !== clubId,
    ),
  };

  return updateCompetitionSeason(competitionId, updatedSeason);
}

// --------------------------------------------------
// RESET DEMO DATA
// --------------------------------------------------

export function resetCompetitionDemoData() {
  competitions = initialCompetitionState;
  hydrated = true;

  persist();
  emitReady();
  emitChange();
}