"use client";

import { useEffect, useSyncExternalStore } from "react";
import { registeredClubs } from "@/lib/data/clubs";
import type { Club } from "@/lib/types/club";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara-admin-clubs-v1";

type NewClub = Omit<Club, "id">;

type ClubStoreResult =
  | { success: true; message: string; club: Club }
  | { success: false; message: string };

async function logClubActivity(
  action: "created" | "updated" | "deleted",
  club: { id: string; name: string; shortName?: string },
) {
  if (isDemoMode()) return;

  const supabase = getStoresSupabaseClient();
  if (!supabase) return;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    console.error(
      "Could not identify user for club activity logging:",
      userError,
    );
    return;
  }

  const { error } = await supabase.from("activity_logs").insert({
    user_id: user?.id ?? null,
    action,
    entity_type: "club",
    entity_id: club.id,
    new_values:
      action === "deleted"
        ? null
        : {
            name: club.name,
            short_name: club.shortName ?? null,
          },
  });

  if (error) {
    console.error("Club saved, but activity logging failed:", error);
  }
}

let clubs: Club[] = [...registeredClubs];
let ready = false;
let initializing: Promise<void> | null = null;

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

async function initializeClubStore(): Promise<void> {
  if (ready || typeof window === "undefined") return;

  if (initializing) return initializing;

  initializing = (async () => {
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

      return;
    }

    const supabase = getStoresSupabaseClient();

    if (!supabase) {
      console.error("Supabase client is unavailable while loading clubs.");
      return;
    }

    try {
      const { data, error } = await supabase
        .from("teams")
        .select("*")
        .order("name", { ascending: true });

      if (error) throw error;

      clubs = (data ?? []).map(
        (c: any): Club => ({
          id: c.id,
          name: c.name,
          shortName: c.short_name ?? "",
          crestUrl: c.crest_url ?? "",
          isOurClub: c.is_our_club === true,
          location: c.city ?? "",
          region: c.country ?? "",
          category: "Other",
          verificationStatus: "Verified",
          contactPerson: "",
          phone: "",
          email: "",
          website: c.website ?? "",
        }),
      );
    } catch (error) {
      console.error("Failed to load clubs from Supabase:", error);
    }
  })().finally(() => {
    ready = true;
    initializing = null;
    notify();
  });

  return initializing;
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

// ADD CLUB
export async function addClub(input: NewClub): Promise<ClubStoreResult> {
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

  if (isDemoMode()) {
    const newClub: Club = { ...input, id: `CLB-${Date.now()}` };
    clubs = [...clubs, newClub];
    saveClubs();
    notify();

    return {
      success: true,
      message: "Club added successfully in demo mode.",
      club: newClub,
    };
  }

  try {
    const supabase = getStoresSupabaseClient();
    if (!supabase) throw new Error("Supabase client is unavailable.");

    const { data, error } = await supabase
      .from("teams")
      .insert({
        name: input.name,
        short_name: input.shortName,
        crest_url: input.crestUrl ?? null,
        city: input.location ?? null,
        country: input.region ?? null,
        is_our_club: input.isOurClub ?? false,
      })
      .select("*")
      .single();

    if (error) throw error;

    const savedClub: Club = { ...input, id: data.id };

    clubs = [...clubs, savedClub];
    saveClubs();
    notify();

    await logClubActivity("created", savedClub);

    return {
      success: true,
      message: "Club added successfully.",
      club: savedClub,
    };
  } catch (error: any) {
    console.error("Failed to add club:", error);

    return {
      success: false,
      message: error.message || "Failed to save club to the database.",
    };
  }
}

// UPDATE CLUB
export async function updateClub(
  id: string,
  updates: Partial<NewClub>,
): Promise<ClubStoreResult> {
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

  if (isDemoMode()) {
    clubs = clubs.map((club) => (club.id === id ? updatedClub : club));
    saveClubs();
    notify();

    return {
      success: true,
      message: "Club updated successfully in demo mode.",
      club: updatedClub,
    };
  }

  try {
    const supabase = getStoresSupabaseClient();
    if (!supabase) throw new Error("Supabase client is unavailable.");

    const { error } = await supabase
      .from("teams")
      .update({
        name: updatedClub.name,
        short_name: updatedClub.shortName,
        crest_url: updatedClub.crestUrl ?? null,
        city: updatedClub.location ?? null,
        country: updatedClub.region ?? null,
        is_our_club: updatedClub.isOurClub ?? false,
      })
      .eq("id", id);

    if (error) throw error;

    clubs = clubs.map((club) => (club.id === id ? updatedClub : club));
    saveClubs();
    notify();

    await logClubActivity("updated", updatedClub);

    return {
      success: true,
      message: "Club updated successfully.",
      club: updatedClub,
    };
  } catch (error: any) {
    console.error("Failed to update club:", error);

    return {
      success: false,
      message: error.message || "Failed to update club in the database.",
    };
  }
}

// DELETE CLUB
export async function deleteClub(id: string): Promise<ClubStoreResult> {
  initializeClubStore();

  const existing = clubs.find((club) => club.id === id);

  if (!existing) {
    return {
      success: false,
      message: "Club not found.",
    };
  }

  if (isDemoMode()) {
    clubs = clubs.filter((club) => club.id !== id);
    saveClubs();
    notify();

    return {
      success: true,
      message: "Club deleted successfully in demo mode.",
      club: existing,
    };
  }

  try {
    const supabase = getStoresSupabaseClient();
    if (!supabase) throw new Error("Supabase client is unavailable.");

    const { error } = await supabase.from("teams").delete().eq("id", id);

    if (error) throw error;

    clubs = clubs.filter((club) => club.id !== id);
    saveClubs();
    notify();

    await logClubActivity("deleted", existing);

    return {
      success: true,
      message: "Club deleted successfully.",
      club: existing,
    };
  } catch (error: any) {
    console.error("Failed to delete club:", error);

    return {
      success: false,
      message: error.message || "Failed to delete club from the database.",
    };
  }
}

export function resetClubDemoData() {
  clubs = [...registeredClubs];
  saveClubs();
  notify();
}
