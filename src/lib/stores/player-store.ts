"use client";

import { useSyncExternalStore } from "react";
import { initialPlayers } from "@/lib/data/players";
import type { Player } from "@/lib/types/player";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara-admin-players-v1";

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
          : player.status === "Inactive"
            ? "Unavailable"
            : "Available"),
    availabilityNotes: player.availabilityNotes ?? "",
    expectedReturnDate: player.expectedReturnDate ?? "",
    photoUrl: player.photoUrl ?? "",
    height: player.height ?? "",
    weight: player.weight ?? "",
    bio: player.bio ?? "",
    contractStart: player.contractStart ?? "",
    contractEnd: player.contractEnd ?? "",
    registrationStatus: player.registrationStatus ?? "Pending",
    previousClubs: player.previousClubs ?? [],
    seasonStats: player.seasonStats ?? [],
  };
}

const initialPlayerState: Player[] = initialPlayers.map(normalizePlayer);

let players: Player[] = initialPlayerState;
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
  } catch (error) {
    console.error("Unable to save player data:", error);
    window.alert(
      "The player changes could not be saved. Browser storage may be full. Try using a smaller player photo.",
    );
  }
}

async function hydrate() {
  if (hydrated || typeof window === "undefined") return;

  hydrated = true;

  // Demo mode: use localStorage + initial data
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
              typeof item.firstName === "string" &&
              typeof item.lastName === "string" &&
              typeof item.squadNumber === "number",
          )
        ) {
          players = parsed.map((player) => normalizePlayer(player as Player));
        }
      }
    } catch (error) {
      console.error("Unable to load saved players:", error);
    }
    emitChange();
    emitReady();
    return;
  }

  // Supabase mode: fetch from database
  const supabase = getStoresSupabaseClient();
  if (!supabase) {
    emitChange();
    emitReady();
    return;
  }

  try {
    const { data, error } = await supabase
      .from("players")
      .select("*")
      .order("squad_number", { ascending: true });

    if (!error && data) {
      players = data.map((p: any) => ({
        id: p.id,
        firstName: p.first_name,
        lastName: p.last_name,
        squadNumber: p.squad_number,
        position: p.position as Player["position"],
        nationality: p.nationality,
        dateOfBirth: p.date_of_birth,
        preferredFoot: p.preferred_foot,
        appearances: p.appearances,
        goals: p.goals,
        assists: p.assists,
        yellowCards: p.yellow_cards ?? 0,
        redCards: p.red_cards ?? 0,
        minutesPlayed: p.minutes_played ?? 0,
        status: p.status,
        joinedDate: p.joined_date,
        photoUrl: p.photo_url ?? "",
        height: p.height_cm ?? "",
        weight: p.weight_kg ?? "",
        bio: p.biography ?? "",
        contractStart: p.contract_start ?? "",
        contractEnd: p.contract_end ?? "",
        registrationStatus: "Registered",
        previousClubs: [],
        seasonStats: [],
      }));
    }
  } catch (error) {
    console.error("Failed to load players from Supabase:", error);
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
  hydrate();
  return players.find((player) => player.id === id);
}

// Synchronous API for UI - fires Supabase sync in background
export function addPlayer(player: Player) {
  hydrate();

  const duplicateNumber = players.some(
    (item) => item.squadNumber === player.squadNumber,
  );

  if (duplicateNumber) {
    return {
      success: false,
      message: `Squad number ${player.squadNumber} is already assigned.`,
    };
  }

  const newPlayer = normalizePlayer(player);
  players = [...players, newPlayer];
  persist();
  emitChange();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("players")
        .insert({
          squad_number: player.squadNumber,
          first_name: player.firstName,
          last_name: player.lastName,
          position: player.position,
          nationality: player.nationality,
          date_of_birth: player.dateOfBirth,
          preferred_foot: player.preferredFoot,
          status: player.status,
          joined_date: player.joinedDate,
          photo_url: player.photoUrl || null,
          biography: player.bio || null,
        })
        .select()
        .single()
        .then(({ data, error }: { data: any; error: any }) => {
          if (!error && data) {
            const syncedPlayer = normalizePlayer({ ...player, id: data.id });
            players = players.map((p) => (p.id === player.id ? syncedPlayer : p));
            persist();
            emitChange();
          }
        });
    }
  }

  return {
    success: true,
    message: "Player added successfully.",
  };
}

export function updatePlayer(updatedPlayer: Player) {
  hydrate();

  const duplicateNumber = players.some(
    (item) =>
      item.id !== updatedPlayer.id &&
      item.squadNumber === updatedPlayer.squadNumber,
  );

  if (duplicateNumber) {
    return {
      success: false,
      message: `Squad number ${updatedPlayer.squadNumber} is already assigned.`,
    };
  }

  const exists = players.some((item) => item.id === updatedPlayer.id);

  if (!exists) {
    return {
      success: false,
      message: "Player could not be found.",
    };
  }

  const normalized = normalizePlayer(updatedPlayer);
  players = players.map((item) =>
    item.id === updatedPlayer.id ? normalized : item,
  );

  persist();
  emitChange();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("players")
        .update({
          squad_number: updatedPlayer.squadNumber,
          first_name: updatedPlayer.firstName,
          last_name: updatedPlayer.lastName,
          position: updatedPlayer.position,
          nationality: updatedPlayer.nationality,
          date_of_birth: updatedPlayer.dateOfBirth,
          preferred_foot: updatedPlayer.preferredFoot,
          status: updatedPlayer.status,
          joined_date: updatedPlayer.joinedDate,
          photo_url: updatedPlayer.photoUrl || null,
          biography: updatedPlayer.bio || null,
        })
        .eq("id", updatedPlayer.id)
        .then(({ error }: { error: any }) => {
          if (error) {
            console.error("Failed to sync player update to Supabase:", error);
          }
        });
    }
  }

  return {
    success: true,
    message: "Player updated successfully.",
  };
}

export function deletePlayer(id: string) {
  hydrate();

  if (!players.some((player) => player.id === id)) {
    return {
      success: false,
      message: "Player could not be found.",
    };
  }

  players = players.filter((player) => player.id !== id);
  persist();
  emitChange();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase.from("players").delete().eq("id", id).then(({ error }: { error: any }) => {
        if (error) {
          console.error("Failed to sync player delete to Supabase:", error);
        }
      });
    }
  }

  return {
    success: true,
    message: "Player deleted successfully.",
  };
}

export function resetPlayerDemoData() {
  players = initialPlayerState.map((player) => normalizePlayer(player));
  hydrated = true;
  persist();
  emitChange();
  emitReady();
}