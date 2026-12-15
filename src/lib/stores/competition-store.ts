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
let hydrationPromise: Promise<void> | null = null;

const listeners = new Set<() => void>();
const readyListeners = new Set<() => void>();

type StoreResult<T = undefined> =
  | {
      success: true;
      message: string;
      competition?: T;
      season?: CompetitionSeason;
    }
  | { success: false; message: string };

function emitChange() {
  listeners.forEach((listener) => listener());
}

function emitReady() {
  readyListeners.forEach((listener) => listener());
}

function persist() {
  if (typeof window === "undefined" || !isDemoMode()) return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(competitions));
  } catch (error) {
    console.error("Unable to save competitions:", error);
    throw new Error(
      "Competition changes could not be saved to browser storage.",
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

function createCompetitionId() {
  return `COMP-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function createSeasonId() {
  return `SEASON-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function isDatabaseId(id: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    id,
  );
}

function toDatabaseCompetitionType(type: Competition["type"]) {
  return type.toLowerCase();
}

function toCompetitionType(type: string): Competition["type"] {
  const normalized = type.toLowerCase();

  switch (normalized) {
    case "cup":
      return "Cup";
    case "international":
      return "International";
    case "friendly":
      return "Friendly";
    case "tournament":
      return "Tournament";
    default:
      return "League";
  }
}

function normalizeCompetition(competition: Competition): Competition {
  return {
    ...competition,
    name: competition.name.trim(),
    shortName: competition.shortName.trim(),
    seasons: (competition.seasons ?? []).map((season) => ({
      ...season,
      name: season.name.trim(),
      participatingClubIds: [...new Set(season.participatingClubIds ?? [])],
    })),
  };
}

function getSupabase() {
  const supabase = getStoresSupabaseClient();

  if (!supabase) {
    throw new Error(
      "Supabase is not available. Check your connection settings.",
    );
  }

  return supabase;
}

async function hydrate() {
  if (hydrated || typeof window === "undefined") return;

  if (hydrationPromise) {
    await hydrationPromise;
    return;
  }

  hydrationPromise = (async () => {
    try {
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

        return;
      }

      const supabase = getSupabase();

      const { data: competitionRows, error: competitionError } = await supabase
        .from("competitions")
        .select("*")
        .order("name", { ascending: true });

      if (competitionError) throw competitionError;

      const { data: seasonRows, error: seasonError } = await supabase
        .from("seasons")
        .select("*")
        .order("start_date", { ascending: false });

      if (seasonError) throw seasonError;

      const { data: participantRows, error: participantError } = await supabase
        .from("competition_season_teams")
        .select("season_id, team_id");

      if (participantError) throw participantError;

      const participantsBySeason = new Map<string, string[]>();

      for (const row of participantRows ?? []) {
        const existing = participantsBySeason.get(row.season_id) ?? [];
        existing.push(row.team_id);
        participantsBySeason.set(row.season_id, existing);
      }

      competitions = (competitionRows ?? []).map((c: any) => {
        const competitionSeasons = (seasonRows ?? [])
          .filter((s: any) => s.competition_id === c.id)
          .map(
            (s: any): CompetitionSeason => ({
              id: s.id,
              name: s.name,
              startDate: s.start_date,
              endDate: s.end_date,
              status: s.status ?? "Upcoming",
              isCurrent: Boolean(s.is_current),
              createdAt: s.created_at,
              updatedAt: s.updated_at,
              participatingClubIds: participantsBySeason.get(s.id) ?? [],
            }),
          );

        return {
          id: c.id,
          name: c.name,
          shortName: c.short_name,
          type: toCompetitionType(c.type),
          format: c.format ?? "League",
          organizer: c.organizer ?? "",
          region: c.region ?? "",
          country: c.country ?? "Ghana",
          description: c.description ?? "",
          logoUrl: c.logo_url ?? "",
          isActive: Boolean(c.is_active),
          status: c.status ?? "Upcoming",
          seasons: competitionSeasons,
          currentSeasonId:
            competitionSeasons.find((s: CompetitionSeason) => s.isCurrent)
              ?.id ?? "",
          createdAt: c.created_at,
          updatedAt: c.updated_at,
        } satisfies Competition;
      });
    } catch (error) {
      console.error("Failed to load competitions from Supabase:", error);
    } finally {
      hydrated = true;
      hydrationPromise = null;
      emitReady();
      emitChange();
    }
  })();

  await hydrationPromise;
}

async function ensureHydrated() {
  if (typeof window !== "undefined" && !hydrated) {
    await hydrate();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  void hydrate();

  return () => listeners.delete(listener);
}

function subscribeReady(listener: () => void) {
  readyListeners.add(listener);
  void hydrate();

  return () => readyListeners.delete(listener);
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

export function getCompetitionById(id: string) {
  void hydrate();
  return competitions.find((competition) => competition.id === id);
}

export function getSeasonById(competitionId: string, seasonId: string) {
  void hydrate();

  const competition = competitions.find((item) => item.id === competitionId);
  return competition?.seasons.find((season) => season.id === seasonId);
}

async function logCompetitionActivity({
  action,
  competitionId,
  oldValues,
  newValues,
}: {
  action: "created" | "updated" | "deleted";
  competitionId: string;
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
}) {
  try {
    const supabase = getSupabase();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    const { error } = await supabase.from("activity_logs").insert({
      user_id: user?.id ?? null,
      action,
      entity_type: "competition",
      entity_id: competitionId,
      old_values: oldValues ?? null,
      new_values: newValues ?? null,
    });

    if (error) throw error;
  } catch (error) {
    console.error("Competition activity logging failed:", {
      action,
      competitionId,
      error,
    });
  }
}

// --------------------------------------------------
// SUPABASE HELPERS
// --------------------------------------------------

function competitionToRow(competition: Competition) {
  return {
    name: competition.name,
    short_name: competition.shortName,
    type: toDatabaseCompetitionType(competition.type),
    format: competition.format,
    organizer: competition.organizer,
    region: competition.region,
    country: competition.country,
    description: competition.description ?? null,
    logo_url: competition.logoUrl || null,
    is_active: competition.isActive,
    status: competition.status,
  };
}

function seasonToRow(
  competitionId: string,
  season: CompetitionSeason,
  isCurrent: boolean,
) {
  return {
    competition_id: competitionId,
    name: season.name,
    start_date: season.startDate,
    end_date: season.endDate,
    status: season.status,
    is_current: isCurrent,
  };
}

async function saveSeasonParticipants(seasonId: string, clubIds: string[]) {
  const supabase = getSupabase();

  const { error: deleteError } = await supabase
    .from("competition_season_teams")
    .delete()
    .eq("season_id", seasonId);

  if (deleteError) throw deleteError;

  const uniqueClubIds = [...new Set(clubIds)];

  if (uniqueClubIds.length === 0) return;

  const { error: insertError } = await supabase
    .from("competition_season_teams")
    .insert(
      uniqueClubIds.map((teamId) => ({
        season_id: seasonId,
        team_id: teamId,
      })),
    );

  if (insertError) throw insertError;
}

async function insertSeason(
  competitionId: string,
  season: CompetitionSeason,
  isCurrent: boolean,
) {
  const supabase = getSupabase();

  const { data, error } = await supabase
    .from("seasons")
    .insert(seasonToRow(competitionId, season, isCurrent))
    .select()
    .single();

  if (error) throw error;

  await saveSeasonParticipants(data.id, season.participatingClubIds);

  return {
    ...season,
    id: data.id,
    isCurrent,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  } satisfies CompetitionSeason;
}

// --------------------------------------------------
// COMPETITION CRUD
// --------------------------------------------------

export async function addCompetition(
  competition: Competition,
): Promise<StoreResult<Competition>> {
  await ensureHydrated();

  if (!competition.name.trim()) {
    return { success: false, message: "Competition name is required." };
  }

  const normalized = normalizeCompetition(competition);

  const duplicate = competitions.some(
    (item) => item.name.toLowerCase() === normalized.name.toLowerCase(),
  );

  if (duplicate) {
    return {
      success: false,
      message: "A competition with this name already exists.",
    };
  }

  let failedAt = "competition creation";
  let createdCompetitionId: string | null = null;

  try {
    if (isDemoMode()) {
      const now = new Date().toISOString();

      const newCompetition: Competition = {
        ...normalized,
        id: createCompetitionId(),
        seasons: normalized.seasons.map((season) => ({
          ...season,
          id: season.id || createSeasonId(),
          isCurrent: Boolean(season.isCurrent),
          createdAt: now,
          updatedAt: now,
        })),
        currentSeasonId: "",
        createdAt: now,
        updatedAt: now,
      };

      const currentSeasonIndex = normalized.seasons.findIndex(
        (season) => season.isCurrent,
      );

      const selectedCurrentIndex =
        currentSeasonIndex >= 0
          ? currentSeasonIndex
          : normalized.seasons.length > 0
            ? 0
            : -1;

      newCompetition.seasons = newCompetition.seasons.map((season, index) => ({
        ...season,
        isCurrent: index === selectedCurrentIndex,
      }));

      newCompetition.currentSeasonId =
        newCompetition.seasons.find((season) => season.isCurrent)?.id ?? "";

      competitions = [...competitions, newCompetition];

      persist();
      emitChange();

      return {
        success: true,
        message: "Competition created successfully.",
        competition: newCompetition,
      };
    }

    const supabase = getSupabase();

    // STEP 1: Create the competition.
    failedAt = "competition database insertion";

    const { data, error } = await supabase
      .from("competitions")
      .insert(competitionToRow(normalized))
      .select()
      .single();

    if (error) throw error;

    if (!data?.id) {
      throw new Error("Supabase did not return the new competition ID.");
    }

    createdCompetitionId = data.id;

    // STEP 2: Determine the current season.
    const currentSeasonIndex = normalized.seasons.findIndex(
      (season) => season.isCurrent,
    );

    const selectedCurrentIndex =
      currentSeasonIndex >= 0
        ? currentSeasonIndex
        : normalized.seasons.length > 0
          ? 0
          : -1;

    // STEP 3: Create seasons and their participating clubs.
    const savedSeasons: CompetitionSeason[] = [];

    for (let index = 0; index < normalized.seasons.length; index++) {
      const season = normalized.seasons[index];

      failedAt = `season creation: ${season.name}`;

      const savedSeason = await insertSeason(
        data.id,
        season,
        index === selectedCurrentIndex,
      );

      savedSeasons.push(savedSeason);
    }

    // STEP 4: Build the saved competition.
    const savedCompetition: Competition = {
      ...normalized,
      id: data.id,
      seasons: savedSeasons,
      currentSeasonId:
        savedSeasons.find((season) => season.isCurrent)?.id ?? "",
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    await logCompetitionActivity({
      action: "created",
      competitionId: savedCompetition.id,
      newValues: {
        name: savedCompetition.name,
        short_name: savedCompetition.shortName,
        type: savedCompetition.type,
        format: savedCompetition.format,
        organizer: savedCompetition.organizer,
        country: savedCompetition.country,
        status: savedCompetition.status,
        seasons_count: savedCompetition.seasons.length,
      },
    });

    competitions = [...competitions, savedCompetition];

    emitChange();

    return {
      success: true,
      message: "Competition created successfully.",
      competition: savedCompetition,
    };
  } catch (error) {
    const dbError = error as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
    };

    console.error("Failed to create competition:", {
      failedAt,
      competitionId: createdCompetitionId,
      message: dbError?.message,
      details: dbError?.details,
      hint: dbError?.hint,
      code: dbError?.code,
      originalError: error,
    });

    return {
      success: false,
      message: `${failedAt}: ${
        dbError?.message || "An unexpected database error occurred."
      }`,
    };
  }
}

export async function updateCompetition(
  updatedCompetition: Competition,
): Promise<StoreResult> {
  await ensureHydrated();

  const existing = competitions.find(
    (item) => item.id === updatedCompetition.id,
  );

  if (!existing) {
    return { success: false, message: "Competition could not be found." };
  }

  const normalized = normalizeCompetition(updatedCompetition);

  if (!normalized.name) {
    return { success: false, message: "Competition name is required." };
  }

  const duplicate = competitions.some(
    (item) =>
      item.id !== normalized.id &&
      item.name.toLowerCase() === normalized.name.toLowerCase(),
  );

  if (duplicate) {
    return {
      success: false,
      message: "Another competition already uses this name.",
    };
  }

  try {
    const now = new Date().toISOString();

    if (isDemoMode()) {
      const updated: Competition = {
        ...normalized,
        createdAt: existing.createdAt,
        updatedAt: now,
      };

      await logCompetitionActivity({
        action: "updated",
        competitionId: normalized.id,
        oldValues: {
          name: existing.name,
          short_name: existing.shortName,
          type: existing.type,
          format: existing.format,
          organizer: existing.organizer,
          country: existing.country,
          status: existing.status,
        },
        newValues: {
          name: normalized.name,
          short_name: normalized.shortName,
          type: normalized.type,
          format: normalized.format,
          organizer: normalized.organizer,
          country: normalized.country,
          status: normalized.status,
        },
      });
      competitions = competitions.map((item) =>
        item.id === updated.id ? updated : item,
      );

      persist();
      emitChange();

      return { success: true, message: "Competition updated successfully." };
    }

    const supabase = getSupabase();

    const { error: competitionError } = await supabase
      .from("competitions")
      .update({
        ...competitionToRow(normalized),
        updated_at: now,
      })
      .eq("id", normalized.id);

    if (competitionError) throw competitionError;

    const existingSeasonIds = new Set(
      existing.seasons
        .filter((season) => isDatabaseId(season.id))
        .map((season) => season.id),
    );

    const updatedSeasonIds = new Set(
      normalized.seasons
        .filter((season) => isDatabaseId(season.id))
        .map((season) => season.id),
    );

    for (const oldSeasonId of existingSeasonIds) {
      if (!updatedSeasonIds.has(oldSeasonId)) {
        const { error } = await supabase
          .from("seasons")
          .delete()
          .eq("id", oldSeasonId);

        if (error) throw error;
      }
    }

    const currentIndex = normalized.seasons.findIndex(
      (season) => season.isCurrent || season.id === normalized.currentSeasonId,
    );
    const selectedCurrentIndex =
      currentIndex >= 0 ? currentIndex : normalized.seasons.length > 0 ? 0 : -1;

    const savedSeasons: CompetitionSeason[] = [];

    for (let index = 0; index < normalized.seasons.length; index++) {
      const season = normalized.seasons[index];
      const isCurrent = index === selectedCurrentIndex;

      if (isDatabaseId(season.id)) {
        const { data, error } = await supabase
          .from("seasons")
          .update({
            ...seasonToRow(normalized.id, season, isCurrent),
            updated_at: now,
          })
          .eq("id", season.id)
          .select()
          .single();

        if (error) throw error;

        await saveSeasonParticipants(season.id, season.participatingClubIds);

        savedSeasons.push({
          ...season,
          isCurrent,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        });
      } else {
        const savedSeason = await insertSeason(
          normalized.id,
          season,
          isCurrent,
        );

        savedSeasons.push(savedSeason);
      }
    }

    await logCompetitionActivity({
      action: "updated",
      competitionId: normalized.id,
      oldValues: {
        name: existing.name,
        short_name: existing.shortName,
        type: existing.type,
        format: existing.format,
        organizer: existing.organizer,
        country: existing.country,
        status: existing.status,
      },
      newValues: {
        name: normalized.name,
        short_name: normalized.shortName,
        type: normalized.type,
        format: normalized.format,
        organizer: normalized.organizer,
        country: normalized.country,
        status: normalized.status,
      },
    });

    competitions = competitions.map((item) =>
      item.id === normalized.id
        ? {
            ...normalized,
            seasons: savedSeasons,
            currentSeasonId:
              savedSeasons.find((season) => season.isCurrent)?.id ?? "",
            createdAt: existing.createdAt,
            updatedAt: now,
          }
        : item,
    );

    emitChange();

    return { success: true, message: "Competition updated successfully." };
  } catch (error) {
    console.error("Failed to update competition:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Competition could not be updated. Please try again.",
    };
  }
}

export async function deleteCompetition(id: string): Promise<StoreResult> {
  await ensureHydrated();

  if (!competitions.some((item) => item.id === id)) {
    return { success: false, message: "Competition could not be found." };
  }

  try {
    if (!isDemoMode()) {
      const supabase = getSupabase();

      const { error } = await supabase
        .from("competitions")
        .delete()
        .eq("id", id);

      if (error) throw error;
    }

    if (!isDemoMode()) {
      await logCompetitionActivity({
        action: "deleted",
        competitionId: id,
        oldValues: {
          name: competitions.find((item) => item.id === id)?.name,
          short_name: competitions.find((item) => item.id === id)?.shortName,
        },
      });
    }

    competitions = competitions.filter((item) => item.id !== id);

    if (isDemoMode()) persist();

    emitChange();

    return { success: true, message: "Competition deleted successfully." };
  } catch (error) {
    console.error("Failed to delete competition:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Competition could not be deleted. Please try again.",
    };
  }
}

export async function updateCompetitionStatus(
  id: string,
  status: CompetitionStatus,
): Promise<StoreResult> {
  await ensureHydrated();

  const competition = competitions.find((item) => item.id === id);

  if (!competition) {
    return { success: false, message: "Competition could not be found." };
  }

  return updateCompetition({ ...competition, status });
}

// --------------------------------------------------
// SEASON MANAGEMENT
// --------------------------------------------------

export async function addCompetitionSeason(
  competitionId: string,
  season: CompetitionSeason,
): Promise<StoreResult> {
  await ensureHydrated();

  const competition = competitions.find((item) => item.id === competitionId);

  if (!competition) {
    return { success: false, message: "Competition could not be found." };
  }

  if (!season.name.trim()) {
    return { success: false, message: "Season name is required." };
  }

  if (
    competition.seasons.some(
      (item) =>
        item.name.trim().toLowerCase() === season.name.trim().toLowerCase(),
    )
  ) {
    return {
      success: false,
      message: "This season already exists for the competition.",
    };
  }

  try {
    const newSeason = {
      ...season,
      name: season.name.trim(),
      participatingClubIds: [...new Set(season.participatingClubIds ?? [])],
    };

    let savedSeason: CompetitionSeason;

    if (isDemoMode()) {
      savedSeason = {
        ...newSeason,
        id: newSeason.id || createSeasonId(),
        isCurrent: newSeason.isCurrent ?? competition.seasons.length === 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    } else {
      savedSeason = await insertSeason(
        competitionId,
        newSeason,
        newSeason.isCurrent ?? competition.seasons.length === 0,
      );
    }

    const shouldBeCurrent =
      savedSeason.isCurrent || competition.seasons.length === 0;

    competitions = competitions.map((item) =>
      item.id === competitionId
        ? {
            ...item,
            seasons: [
              ...item.seasons.map((s) => ({
                ...s,
                isCurrent: shouldBeCurrent ? false : s.isCurrent,
              })),
              { ...savedSeason, isCurrent: shouldBeCurrent },
            ],
            currentSeasonId: shouldBeCurrent
              ? savedSeason.id
              : item.currentSeasonId,
            updatedAt: new Date().toISOString(),
          }
        : item,
    );

    if (isDemoMode()) persist();
    emitChange();

    return {
      success: true,
      message: "Season added successfully.",
      season: savedSeason,
    };
  } catch (error) {
    console.error("Failed to add season:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Season could not be saved. Please try again.",
    };
  }
}

export async function updateCompetitionSeason(
  competitionId: string,
  updatedSeason: CompetitionSeason,
): Promise<StoreResult> {
  await ensureHydrated();

  const competition = competitions.find((item) => item.id === competitionId);

  if (!competition) {
    return { success: false, message: "Competition could not be found." };
  }

  const existingSeason = competition.seasons.find(
    (season) => season.id === updatedSeason.id,
  );

  if (!existingSeason) {
    return { success: false, message: "Season could not be found." };
  }

  if (!updatedSeason.name.trim()) {
    return { success: false, message: "Season name is required." };
  }

  if (
    competition.seasons.some(
      (season) =>
        season.id !== updatedSeason.id &&
        season.name.trim().toLowerCase() ===
          updatedSeason.name.trim().toLowerCase(),
    )
  ) {
    return {
      success: false,
      message: "Another season already uses this name.",
    };
  }

  try {
    const now = new Date().toISOString();
    const nextSeason = {
      ...updatedSeason,
      name: updatedSeason.name.trim(),
      participatingClubIds: [
        ...new Set(updatedSeason.participatingClubIds ?? []),
      ],
      updatedAt: now,
    };

    if (!isDemoMode()) {
      const supabase = getSupabase();

      const { error } = await supabase
        .from("seasons")
        .update({
          name: nextSeason.name,
          start_date: nextSeason.startDate,
          end_date: nextSeason.endDate,
          status: nextSeason.status,
          updated_at: now,
        })
        .eq("id", nextSeason.id);

      if (error) throw error;

      await saveSeasonParticipants(
        nextSeason.id,
        nextSeason.participatingClubIds,
      );
    }

    competitions = competitions.map((item) =>
      item.id === competitionId
        ? {
            ...item,
            seasons: item.seasons.map((season) =>
              season.id === nextSeason.id ? nextSeason : season,
            ),
            updatedAt: now,
          }
        : item,
    );

    if (isDemoMode()) persist();
    emitChange();

    return { success: true, message: "Season updated successfully." };
  } catch (error) {
    console.error("Failed to update season:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Season could not be updated. Please try again.",
    };
  }
}

export async function deleteCompetitionSeason(
  competitionId: string,
  seasonId: string,
): Promise<StoreResult> {
  await ensureHydrated();

  const competition = competitions.find((item) => item.id === competitionId);

  if (!competition) {
    return { success: false, message: "Competition could not be found." };
  }

  if (!competition.seasons.some((season) => season.id === seasonId)) {
    return { success: false, message: "Season could not be found." };
  }

  try {
    if (!isDemoMode()) {
      const supabase = getSupabase();

      const { error } = await supabase
        .from("seasons")
        .delete()
        .eq("id", seasonId);

      if (error) throw error;
    }

    competitions = competitions.map((item) => {
      if (item.id !== competitionId) return item;

      const remainingSeasons = item.seasons.filter(
        (season) => season.id !== seasonId,
      );

      const currentSeasonId =
        item.currentSeasonId === seasonId
          ? (remainingSeasons[0]?.id ?? "")
          : item.currentSeasonId;

      return {
        ...item,
        seasons: remainingSeasons.map((season, index) => ({
          ...season,
          isCurrent:
            season.id === currentSeasonId || (!currentSeasonId && index === 0),
        })),
        currentSeasonId: currentSeasonId || remainingSeasons[0]?.id || "",
        updatedAt: new Date().toISOString(),
      };
    });

    if (isDemoMode()) persist();
    emitChange();

    return { success: true, message: "Season deleted successfully." };
  } catch (error) {
    console.error("Failed to delete season:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Season could not be deleted. Please try again.",
    };
  }
}

export async function setCurrentCompetitionSeason(
  competitionId: string,
  seasonId: string,
): Promise<StoreResult> {
  await ensureHydrated();

  const competition = competitions.find((item) => item.id === competitionId);

  if (!competition) {
    return { success: false, message: "Competition could not be found." };
  }

  if (!competition.seasons.some((season) => season.id === seasonId)) {
    return { success: false, message: "Season could not be found." };
  }

  try {
    if (!isDemoMode()) {
      const supabase = getSupabase();

      const { error: clearError } = await supabase
        .from("seasons")
        .update({ is_current: false })
        .eq("competition_id", competitionId);

      if (clearError) throw clearError;

      const { error: setError } = await supabase
        .from("seasons")
        .update({ is_current: true })
        .eq("id", seasonId);

      if (setError) throw setError;
    }

    competitions = competitions.map((item) =>
      item.id === competitionId
        ? {
            ...item,
            currentSeasonId: seasonId,
            seasons: item.seasons.map((season) => ({
              ...season,
              isCurrent: season.id === seasonId,
            })),
            updatedAt: new Date().toISOString(),
          }
        : item,
    );

    if (isDemoMode()) persist();
    emitChange();

    return {
      success: true,
      message: "Current season updated successfully.",
    };
  } catch (error) {
    console.error("Failed to update current season:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Current season could not be updated. Please try again.",
    };
  }
}

export async function updateSeasonStatus(
  competitionId: string,
  seasonId: string,
  status: SeasonStatus,
): Promise<StoreResult> {
  await ensureHydrated();

  const competition = competitions.find((item) => item.id === competitionId);
  const season = competition?.seasons.find((item) => item.id === seasonId);

  if (!competition) {
    return { success: false, message: "Competition could not be found." };
  }

  if (!season) {
    return { success: false, message: "Season could not be found." };
  }

  return updateCompetitionSeason(competitionId, { ...season, status });
}

// --------------------------------------------------
// PARTICIPATING CLUBS
// --------------------------------------------------

export async function addParticipatingClub(
  competitionId: string,
  seasonId: string,
  clubId: string,
): Promise<StoreResult> {
  await ensureHydrated();

  const competition = competitions.find((item) => item.id === competitionId);
  const season = competition?.seasons.find((item) => item.id === seasonId);

  if (!competition) {
    return { success: false, message: "Competition could not be found." };
  }

  if (!season) {
    return { success: false, message: "Season could not be found." };
  }

  if (season.participatingClubIds.includes(clubId)) {
    return { success: false, message: "This club is already participating." };
  }

  return updateCompetitionSeason(competitionId, {
    ...season,
    participatingClubIds: [...season.participatingClubIds, clubId],
  });
}

export async function removeParticipatingClub(
  competitionId: string,
  seasonId: string,
  clubId: string,
): Promise<StoreResult> {
  await ensureHydrated();

  const competition = competitions.find((item) => item.id === competitionId);
  const season = competition?.seasons.find((item) => item.id === seasonId);

  if (!competition) {
    return { success: false, message: "Competition could not be found." };
  }

  if (!season) {
    return { success: false, message: "Season could not be found." };
  }

  if (!season.participatingClubIds.includes(clubId)) {
    return { success: false, message: "This club is not participating." };
  }

  return updateCompetitionSeason(competitionId, {
    ...season,
    participatingClubIds: season.participatingClubIds.filter(
      (id) => id !== clubId,
    ),
  });
}

// --------------------------------------------------
// RESET DEMO DATA
// --------------------------------------------------

export function resetCompetitionDemoData() {
  if (!isDemoMode()) {
    console.warn("Competition demo reset is only available in demo mode.");
    return;
  }

  competitions = initialCompetitionState.map((competition) => ({
    ...competition,
    seasons: competition.seasons.map((season) => ({
      ...season,
      participatingClubIds: [...season.participatingClubIds],
    })),
  }));

  hydrated = true;
  persist();
  emitReady();
  emitChange();
}
