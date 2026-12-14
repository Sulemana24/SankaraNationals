"use client";

import { useSyncExternalStore } from "react";
import { initialPlayers } from "@/lib/data/players";
import type { Player } from "@/lib/types/player";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara-admin-players-v1";

// Frontend values -> PostgreSQL enum values
const positionToDatabase: Record<Player["position"], string> = {
  Goalkeeper: "GK",
  Defender: "DEF",
  Midfielder: "MID",
  Forward: "FWD",
};

const statusToDatabase: Record<Player["status"], string> = {
  Active: "active",
  Injured: "injured",
  Suspended: "suspended",
  Transferred: "transferred",
  Loaned: "loaned",
};

// PostgreSQL enum values -> frontend values
const positionFromDatabase: Record<string, Player["position"]> = {
  GK: "Goalkeeper",
  DEF: "Defender",
  MID: "Midfielder",
  FWD: "Forward",
};

const statusFromDatabase: Record<string, Player["status"]> = {
  active: "Active",
  injured: "Injured",
  suspended: "Suspended",
  transferred: "Transferred",
  loaned: "Loaned",
};

function normalizePlayer(player: Player): Player {
  return {
    ...player,
    yellowCards: player.yellowCards ?? 0,
    redCards: player.redCards ?? 0,
    minutesPlayed: player.minutesPlayed ?? 0,

    availability:
      player.availability ??
      (player.status === "Injured"
        ? "Injured"
        : player.status === "Suspended"
          ? "Suspended"
          : player.status === "Transferred" || player.status === "Loaned"
            ? "Unavailable"
            : "Available"),

    availabilityNotes: player.availabilityNotes ?? "",
    medicalNotes: player.medicalNotes ?? "",
    expectedReturnDate: player.expectedReturnDate ?? "",

    photoUrl: player.photoUrl ?? "",
    height: player.height ?? "",
    weight: player.weight ?? "",
    bio: player.bio ?? "",

    contractStart: player.contractStart ?? "",
    contractEnd: player.contractEnd ?? "",
    contractStatus: player.contractStatus ?? "No Contract",
    registrationStatus: player.registrationStatus ?? "Pending",

    previousClubs: player.previousClubs ?? [],
    seasonStats: player.seasonStats ?? [],
  };
}

function mapDatabasePlayer(row: any): Player {
  const position = positionFromDatabase[row.position];
  const status = statusFromDatabase[row.status];

  if (!position || !status) {
    throw new Error(
      `Unsupported player position or status returned by database: ${row.position}, ${row.status}`,
    );
  }

  return normalizePlayer({
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    squadNumber: row.squad_number ?? 0,
    position,
    nationality: row.nationality,
    dateOfBirth: row.date_of_birth,

    preferredFoot:
      row.preferred_foot === "left"
        ? "Left"
        : row.preferred_foot === "both"
          ? "Both"
          : "Right",

    appearances: row.appearances ?? 0,
    goals: row.goals ?? 0,
    assists: row.assists ?? 0,
    yellowCards: row.yellow_cards ?? 0,
    redCards: row.red_cards ?? 0,
    minutesPlayed: row.minutes_played ?? 0,

    status,
    availability: row.availability,
    availabilityNotes: row.availability_notes ?? "",
    medicalNotes: row.medical_notes ?? "",
    expectedReturnDate: row.expected_return_date ?? "",

    joinedDate: row.joined_date,
    photoUrl: row.photo_url ?? "",
    height: row.height_cm ?? "",
    weight: row.weight_kg ?? "",
    bio: row.biography ?? "",

    contractStart: row.contract_start ?? "",
    contractEnd: row.contract_end ?? "",
    contractStatus: row.contract_status ?? "No Contract",
    registrationStatus: row.registration_status ?? "Pending",

    previousClubs: row.previous_clubs ?? [],
    seasonStats: Array.isArray(row.season_stats) ? row.season_stats : [],
  });
}

function toDatabasePlayer(player: Player) {
  const normalized = normalizePlayer(player);

  return {
    squad_number: normalized.squadNumber || null,
    first_name: normalized.firstName.trim(),
    last_name: normalized.lastName.trim(),
    position: positionToDatabase[normalized.position],
    nationality: normalized.nationality.trim(),
    date_of_birth: normalized.dateOfBirth,
    preferred_foot: normalized.preferredFoot.toLowerCase(),
    status: statusToDatabase[normalized.status],

    joined_date: normalized.joinedDate,
    left_date:
      normalized.status === "Transferred"
        ? new Date().toISOString().slice(0, 10)
        : null,

    photo_url: normalized.photoUrl || null,
    biography: normalized.bio || null,
    height_cm: normalized.height === "" ? null : Number(normalized.height),
    weight_kg: normalized.weight === "" ? null : Number(normalized.weight),

    appearances: normalized.appearances ?? 0,
    goals: normalized.goals ?? 0,
    assists: normalized.assists ?? 0,
    yellow_cards: normalized.yellowCards ?? 0,
    red_cards: normalized.redCards ?? 0,
    minutes_played: normalized.minutesPlayed ?? 0,

    availability: normalized.availability ?? "Available",
    availability_notes: normalized.availabilityNotes || null,
    medical_notes: normalized.medicalNotes || null,
    expected_return_date: normalized.expectedReturnDate || null,

    contract_start: normalized.contractStart || null,
    contract_end: normalized.contractEnd || null,
    contract_status: normalized.contractStatus ?? "No Contract",

    registration_status: normalized.registrationStatus ?? "Pending",

    previous_clubs: normalized.previousClubs ?? [],
    season_stats: normalized.seasonStats ?? [],
  };
}

const initialPlayerState = initialPlayers.map(normalizePlayer);

let players: Player[] = initialPlayerState;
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
  } catch (error) {
    console.error("Unable to save player data:", error);
    throw new Error(
      "Unable to save player data in browser storage. Try using a smaller player photo.",
    );
  }
}

function hydrate(): Promise<void> {
  if (hydrated || typeof window === "undefined") {
    return Promise.resolve();
  }

  if (hydrationPromise) return hydrationPromise;

  hydrationPromise = (async () => {
    try {
      if (isDemoMode()) {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
          const parsed: unknown = JSON.parse(saved);

          if (
            Array.isArray(parsed) &&
            parsed.every(
              (item) =>
                item &&
                typeof item.id === "string" &&
                typeof item.firstName === "string" &&
                typeof item.lastName === "string" &&
                typeof item.squadNumber === "number",
            )
          ) {
            players = parsed.map((player) => normalizePlayer(player as Player));
          }
        }

        return;
      }

      const supabase = getStoresSupabaseClient();

      if (!supabase) {
        throw new Error("Supabase client is unavailable.");
      }

      const { data, error } = await supabase
        .from("players")
        .select("*")
        .order("squad_number", { ascending: true });

      if (error) throw error;

      players = (data ?? []).map(mapDatabasePlayer);
    } catch (error) {
      console.error("Failed to load players:", error);
    } finally {
      hydrated = true;
      emitChange();
      emitReady();
    }
  })();

  return hydrationPromise;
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
  return players;
}

function getServerSnapshot() {
  return initialPlayerState;
}

function getReadySnapshot() {
  return hydrated;
}

function getServerReadySnapshot() {
  return false;
}

export function usePlayers() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function usePlayerStoreReady() {
  return useSyncExternalStore(
    subscribeReady,
    getReadySnapshot,
    getServerReadySnapshot,
  );
}

export function getPlayerById(id: string) {
  void hydrate();
  return players.find((player) => player.id === id);
}

// ADD PLAYER
export async function addPlayer(player: Player) {
  await hydrate();

  const duplicateNumber = players.some(
    (item) =>
      item.squadNumber === player.squadNumber && player.squadNumber !== 0,
  );

  if (duplicateNumber) {
    return {
      success: false,
      message: `Squad number ${player.squadNumber} is already assigned.`,
    };
  }

  if (
    !player.firstName.trim() ||
    !player.lastName.trim() ||
    !player.nationality.trim() ||
    !player.dateOfBirth
  ) {
    return {
      success: false,
      message: "Please complete all required player fields.",
    };
  }

  if (isDemoMode()) {
    const newPlayer = normalizePlayer(player);

    players = [...players, newPlayer];
    persist();
    emitChange();

    return {
      success: true,
      message: "Player added successfully in demo mode.",
      player: newPlayer,
    };
  }

  try {
    const supabase = getStoresSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase client is unavailable.");
    }

    const { data, error } = await supabase
      .from("players")
      .insert(toDatabasePlayer(player))
      .select("*")
      .single();

    if (error) throw error;

    const savedPlayer = {
      ...normalizePlayer(player),
      ...mapDatabasePlayer(data),
    };

    // Update the local player store first.
    players = [...players, savedPlayer];
    emitChange();

    // Record the activity separately.
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      console.error(
        "Could not identify the user for activity logging:",
        userError,
      );
    } else {
      const { error: activityError } = await supabase
        .from("activity_logs")
        .insert({
          user_id: user?.id ?? null,
          action: "created",
          entity_type: "player",
          entity_id: data.id,
          new_values: {
            first_name: data.first_name,
            last_name: data.last_name,
            squad_number: data.squad_number,
          },
        });

      if (activityError) {
        console.error(
          "Player saved, but activity logging failed:",
          activityError,
        );
      }
    }

    return {
      success: true,
      message: "Player saved successfully.",
      player: savedPlayer,
    };
  } catch (error: any) {
    console.error("Failed to add player:", error);

    return {
      success: false,
      message:
        error.code === "23505"
          ? `Squad number ${player.squadNumber} is already assigned.`
          : error.message || "Failed to save player to the database.",
    };
  }
}

// UPDATE PLAYER
export async function updatePlayer(updatedPlayer: Player) {
  await hydrate();

  const exists = players.some((item) => item.id === updatedPlayer.id);

  if (!exists) {
    return {
      success: false,
      message: "Player could not be found.",
    };
  }

  const duplicateNumber = players.some(
    (item) =>
      item.id !== updatedPlayer.id &&
      item.squadNumber === updatedPlayer.squadNumber &&
      updatedPlayer.squadNumber !== 0,
  );

  if (duplicateNumber) {
    return {
      success: false,
      message: `Squad number ${updatedPlayer.squadNumber} is already assigned.`,
    };
  }

  if (isDemoMode()) {
    const normalized = normalizePlayer(updatedPlayer);

    players = players.map((item) =>
      item.id === updatedPlayer.id ? normalized : item,
    );

    persist();
    emitChange();

    return {
      success: true,
      message: "Player updated successfully in demo mode.",
      player: normalized,
    };
  }

  try {
    const supabase = getStoresSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase client is unavailable.");
    }

    const { data, error } = await supabase
      .from("players")
      .update(toDatabasePlayer(updatedPlayer))
      .eq("id", updatedPlayer.id)
      .select("*")
      .single();

    if (error) throw error;

    const savedPlayer = normalizePlayer({
      ...updatedPlayer,
      ...mapDatabasePlayer(data),
    });

    players = players.map((item) =>
      item.id === updatedPlayer.id ? savedPlayer : item,
    );

    emitChange();

    return {
      success: true,
      message: "Player updated successfully.",
      player: savedPlayer,
    };
  } catch (error: any) {
    console.error("Failed to update player:", error);

    return {
      success: false,
      message:
        error.code === "23505"
          ? `Squad number ${updatedPlayer.squadNumber} is already assigned.`
          : error.message || "Failed to update player in the database.",
    };
  }
}

// DELETE PLAYER
export async function deletePlayer(id: string) {
  await hydrate();

  if (!players.some((player) => player.id === id)) {
    return {
      success: false,
      message: "Player could not be found.",
    };
  }

  if (isDemoMode()) {
    players = players.filter((player) => player.id !== id);
    persist();
    emitChange();

    return {
      success: true,
      message: "Player deleted successfully in demo mode.",
    };
  }

  try {
    const supabase = getStoresSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase client is unavailable.");
    }

    const { data, error } = await supabase
      .from("players")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      throw new Error(
        "Player was not deleted. Check your permissions or confirm that the player still exists.",
      );
    }

    players = players.filter((player) => player.id !== id);
    emitChange();

    return {
      success: true,
      message: "Player deleted successfully.",
    };
  } catch (error: any) {
    console.error("Failed to delete player:", error);

    return {
      success: false,
      message: error.message || "Failed to delete player from the database.",
    };
  }
}

export function resetPlayerDemoData() {
  players = initialPlayerState.map(normalizePlayer);
  hydrated = true;
  hydrationPromise = null;
  persist();
  emitChange();
  emitReady();
}
