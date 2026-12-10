"use client";

import { useSyncExternalStore } from "react";
import { initialCompetitions } from "@/lib/data/competitions";
import type {
  Competition,
  CompetitionSeason,
  CompetitionStatus,
  SeasonStatus,
} from "@/lib/types/competition";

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

function hydrate() {
  if (hydrated || typeof window === "undefined") return;

  hydrated = true;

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

  competitions = competitions.map((item) =>
    item.id === updatedCompetition.id
      ? {
          ...updatedCompetition,
          createdAt: existing.createdAt,
          updatedAt: new Date().toISOString(),
        }
      : item,
  );

  persist();
  emitChange();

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

  competitions = competitions.map((item) =>
    item.id === competitionId
      ? {
          ...item,
          seasons: item.seasons.map((season) =>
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
        }
      : item,
  );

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

  competitions = competitions.map((item) =>
    item.id === competitionId
      ? {
          ...item,
          seasons: remainingSeasons,
          currentSeasonId:
            item.currentSeasonId === seasonId
              ? remainingSeasons[0]?.id
              : item.currentSeasonId,
          updatedAt: new Date().toISOString(),
        }
      : item,
  );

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
