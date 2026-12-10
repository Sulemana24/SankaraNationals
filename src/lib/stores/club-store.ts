"use client";

import { useEffect, useSyncExternalStore } from "react";
import { registeredClubs } from "@/lib/data/clubs";
import type { Club } from "@/lib/types/club";

const STORAGE_KEY = "sankara-admin-clubs-v1";

type NewClub = Omit<Club, "id">;

type ClubStoreResult =
  | { success: true; message: string; club: Club }
  | { success: false; message: string };

let clubs: Club[] = [...registeredClubs];
let ready = false;

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function saveClubs() {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clubs));
  } catch {
    console.error("Unable to save clubs to browser storage.");
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getClubs() {
  return clubs;
}

function getReady() {
  return ready;
}

function initializeClubStore() {
  if (ready || typeof window === "undefined") return;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        clubs = parsed;
      }
    }
  } catch {
    console.error("Unable to load saved clubs.");
  }

  ready = true;
  notify();
}

export function useClubs() {
  return useSyncExternalStore(subscribe, getClubs, getClubs);
}

export function useClubStoreReady() {
  const isReady = useSyncExternalStore(subscribe, getReady, () => false);

  useEffect(() => {
    initializeClubStore();
  }, []);

  return isReady;
}

export function getClubById(id: string) {
  return clubs.find((club) => club.id === id);
}

export function addClub(input: NewClub): ClubStoreResult {
  const existing = clubs.some(
    (club) =>
      club.name.trim().toLowerCase() === input.name.trim().toLowerCase(),
  );

  if (existing) {
    return {
      success: false,
      message: "A club with this name already exists.",
    };
  }

  const newClub: Club = {
    ...input,
    id: `CLB-${Date.now()}`,
  };

  clubs = [...clubs, newClub];
  saveClubs();
  notify();

  return {
    success: true,
    message: "Club added successfully.",
    club: newClub,
  };
}

export function updateClub(
  id: string,
  updates: Partial<NewClub>,
): ClubStoreResult {
  const existing = clubs.find((club) => club.id === id);

  if (!existing) {
    return {
      success: false,
      message: "Club not found.",
    };
  }

  const duplicate = clubs.some(
    (club) =>
      club.id !== id &&
      club.name.trim().toLowerCase() ===
        (updates.name ?? existing.name).trim().toLowerCase(),
  );

  if (duplicate) {
    return {
      success: false,
      message: "Another club already uses this name.",
    };
  }

  const updatedClub: Club = {
    ...existing,
    ...updates,
    id,
  };

  clubs = clubs.map((club) => (club.id === id ? updatedClub : club));

  saveClubs();
  notify();

  return {
    success: true,
    message: "Club updated successfully.",
    club: updatedClub,
  };
}

export function deleteClub(id: string) {
  const existing = clubs.find((club) => club.id === id);

  if (!existing) {
    return {
      success: false,
      message: "Club not found.",
    };
  }

  clubs = clubs.filter((club) => club.id !== id);

  saveClubs();
  notify();

  return {
    success: true,
    message: "Club deleted successfully.",
  };
}

export function resetClubDemoData() {
  clubs = [...registeredClubs];
  saveClubs();
  notify();
}
