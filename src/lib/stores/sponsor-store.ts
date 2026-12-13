"use client";

import { useSyncExternalStore } from "react";
import { initialSponsors } from "@/lib/data/sponsors";
import type { Sponsor, SponsorStatus } from "@/lib/types/sponsor";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara-admin-sponsors-v1";

let sponsors: Sponsor[] = initialSponsors.map((sponsor) => ({ ...sponsor }));
let hydrated = false;

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sponsors));
    notify();
    return true;
  } catch {
    return false;
  }
}

async function hydrate() {
  if (hydrated || typeof window === "undefined") return;

  hydrated = true;

  if (isDemoMode()) {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          sponsors = parsed as Sponsor[];
        }
      }
    } catch {
      sponsors = initialSponsors.map((sponsor) => ({ ...sponsor }));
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
      .from("sponsors")
      .select("*")
      .order("tier", { ascending: false })
      .order("display_order", { ascending: true });

    if (!error && data) {
      sponsors = data.map((s: any) => ({
        id: s.id,
        name: s.name,
        slug: s.slug,
        description: s.description ?? "",
        logoUrl: s.logo_url ?? "",
        websiteUrl: s.website_url ?? "",
        category: s.category,
        tier: s.tier,
        contractStart: s.contract_start,
        contractEnd: s.contract_end ?? "",
        isActive: s.is_active,
        displayOrder: s.display_order,
        createdAt: s.created_at,
        updatedAt: s.updated_at,
      }));
    }
  } catch (error) {
    console.error("Failed to load sponsors from Supabase:", error);
  }

  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  hydrate();

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return sponsors;
}

function getServerSnapshot() {
  return initialSponsors;
}

export function useSponsors() {
  const data = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useSyncExternalStore(
    subscribe,
    () => hydrated,
    () => false,
  );

  return data;
}

export function useSponsorStoreReady() {
  return useSyncExternalStore(
    subscribe,
    () => hydrated,
    () => false,
  );
}

export function getSponsorById(id: string) {
  hydrate();
  return sponsors.find((sponsor) => sponsor.id === id);
}

// Synchronous API for UI - fires Supabase sync in background
export function addSponsor(sponsor: Sponsor) {
  hydrate();

  sponsors = [...sponsors, { ...sponsor, id: `sponsor-${Date.now()}` }];
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("sponsors")
        .insert({
          name: sponsor.name,
          slug: sponsor.slug,
          description: sponsor.description ?? null,
          logo_url: sponsor.logoUrl ?? null,
          website_url: sponsor.websiteUrl ?? null,
          category: sponsor.category,
          tier: sponsor.tier,
          contract_start: sponsor.contractStart,
          contract_end: sponsor.contractEnd ?? null,
          is_active: sponsor.isActive,
          display_order: sponsor.displayOrder,
        })
        .select()
        .single()
        .then(({ data, error }: { data: any; error: any }) => {
          if (!error && data) {
            const syncedSponsor = { ...sponsor, id: data.id };
            sponsors = sponsors.map((s) => (s.id === sponsor.id ? syncedSponsor : s));
            persist();
            notify();
          }
        });
    }
  }

  return { success: true, message: "Sponsor added successfully." };
}

export function updateSponsor(sponsor: Sponsor) {
  hydrate();

  const index = sponsors.findIndex((s) => s.id === sponsor.id);
  if (index === -1) {
    return { success: false, message: "Sponsor not found" };
  }

  sponsors[index] = sponsor;
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("sponsors")
        .update({
          name: sponsor.name,
          description: sponsor.description ?? null,
          logo_url: sponsor.logoUrl ?? null,
          website_url: sponsor.websiteUrl ?? null,
          category: sponsor.category,
          tier: sponsor.tier,
          contract_start: sponsor.contractStart,
          contract_end: sponsor.contractEnd ?? null,
          is_active: sponsor.isActive,
          display_order: sponsor.displayOrder,
        })
        .eq("id", sponsor.id)
        .then(({ error }: { error: any }) => {
          if (error) {
            console.error("Failed to sync sponsor update to Supabase:", error);
          }
        });
    }
  }

  return { success: true, message: "Sponsor updated successfully." };
}

export function deleteSponsor(id: string) {
  hydrate();

  const index = sponsors.findIndex((s) => s.id === id);
  if (index === -1) {
    return { success: false, message: "Sponsor not found" };
  }

  sponsors.splice(index, 1);
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase.from("sponsors").delete().eq("id", id).then(({ error }: { error: any }) => {
        if (error) {
          console.error("Failed to sync sponsor delete to Supabase:", error);
        }
      });
    }
  }

  return { success: true, message: "Sponsor deleted successfully." };
}

export function updateSponsorStatus(id: string, status: SponsorStatus) {
  const sponsor = sponsors.find((s) => s.id === id);
  if (!sponsor) return { success: false, message: "Sponsor not found" };

  return updateSponsor({ ...sponsor, status });
}

export function resetSponsorDemoData() {
  sponsors = initialSponsors.map((sponsor) => ({ ...sponsor }));
  hydrated = true;
  persist();
  notify();
}