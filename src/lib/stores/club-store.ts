"use client";

import { useEffect, useSyncExternalStore, useState } from "react";
import { registeredClubs } from "@/lib/data/clubs";
import type { Club } from "@/lib/types/club";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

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

async function initializeClubStore() {
  if (ready || typeof window === "undefined") return;

  ready = true;

  if (isDemoMode()) {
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
    notify();
    return;
  }

  const supabase = getStoresSupabaseClient();
  if (!supabase) {
    notify();
    return;
  }

  try {
    const { data, error } = await supabase
      .from("teams")
      .select("*")
      .order("name", { ascending: true });

    if (!error && data) {
      clubs = data.map((c: any) => ({
        id: c.id,
        name: c.name,
        shortName: c.short_name,
        crestUrl: c.crest_url ?? "",
        location: c.city ?? "",
        region: c.country ?? "",
        category: "Other",
        verificationStatus: "Verified",
        contactPerson: "",
        phone: "",
        email: "",
        website: c.website ?? "",
      }));
    }
  } catch (error) {
    console.error("Failed to load clubs from Supabase:", error);
  }

  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  initializeClubStore();

  return () => {
    listeners.delete(listener);
  };
}

function getClubs() {
  return clubs;
}

function getReady() {
  return ready;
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
  initializeClubStore();
  return clubs.find((club) => club.id === id);
}

// Synchronous API for UI - fires Supabase sync in background
export function addClub(input: NewClub): ClubStoreResult {
  initializeClubStore();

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

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("teams")
        .insert({
          name: input.name,
          short_name: input.shortName,
          crest_url: input.crestUrl ?? null,
          city: input.location ?? null,
          country: input.region ?? null,
        })
        .select()
        .single()
        .then(({ data, error }: { data: any; error: any }) => {
          if (!error && data) {
            const syncedClub = { ...newClub, id: data.id };
            clubs = clubs.map((c) => (c.id === newClub.id ? syncedClub : c));
            saveClubs();
            notify();
          }
        });
    }
  }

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
  initializeClubStore();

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

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("teams")
        .update({
          name: updates.name ?? existing.name,
          short_name: updates.shortName ?? existing.shortName,
          crest_url: updates.crestUrl ?? existing.crestUrl ?? null,
          city: updates.location ?? existing.location ?? null,
          country: updates.region ?? existing.region ?? null,
        })
        .eq("id", id)
        .then(({ error }: { error: any }) => {
          if (error) {
            console.error("Failed to sync club update to Supabase:", error);
          }
        });
    }
  }

  return {
    success: true,
    message: "Club updated successfully.",
    club: updatedClub,
  };
}

export function deleteClub(id: string) {
  initializeClubStore();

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

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase.from("teams").delete().eq("id", id).then(({ error }: { error: any }) => {
        if (error) {
          console.error("Failed to sync club delete to Supabase:", error);
        }
      });
    }
  }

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