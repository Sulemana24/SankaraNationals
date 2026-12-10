"use client";

import { useSyncExternalStore } from "react";
import { initialPlayers } from "@/lib/data/players";
import type { Player } from "@/lib/types/player";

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
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
  } catch (error) {
    console.error("Unable to save player data:", error);
    window.alert(
      "The player changes could not be saved. Browser storage may be full. Try using a smaller player photo.",
    );
  }
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;

  hydrated = true;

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

  players = [...players, normalizePlayer(player)];

  persist();
  emitChange();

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

  players = players.map((item) =>
    item.id === updatedPlayer.id ? normalizePlayer(updatedPlayer) : item,
  );

  persist();
  emitChange();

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
