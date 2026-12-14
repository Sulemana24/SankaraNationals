"use client";

import { useSyncExternalStore } from "react";
import { initialSponsors } from "@/lib/data/sponsors";
import type { Sponsor, SponsorStatus } from "@/lib/types/sponsor";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

async function logSponsorActivity(
  action: "created" | "updated" | "deleted",
  sponsor: Sponsor,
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
      "Could not identify user for sponsor activity logging:",
      userError,
    );
    return;
  }

  const { error } = await supabase.from("activity_logs").insert({
    user_id: user?.id ?? null,
    action,
    entity_type: "sponsor",
    entity_id: sponsor.id,
    new_values:
      action === "deleted"
        ? null
        : {
            name: sponsor.name,
            category: sponsor.category,
            tier: sponsor.tier,
            status: sponsor.status,
          },
  });

  if (error) {
    console.error("Sponsor saved, but activity logging failed:", error);
  }
}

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
        status: s.status ?? "Active",
        contactPerson: s.contact_person ?? "",
        email: s.email ?? "",
        phone: s.phone ?? "",
        sponsorshipAmount: s.sponsorship_amount ?? undefined,
        currency: s.currency ?? "GHS",
        benefits: s.benefits ?? [],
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

// ADD SPONSOR
export async function addSponsor(sponsor: Sponsor) {
  hydrate();

  if (isDemoMode()) {
    const newSponsor = { ...sponsor, id: `sponsor-${Date.now()}` };
    sponsors = [...sponsors, newSponsor];
    persist();
    notify();

    return {
      success: true,
      message: "Sponsor added successfully in demo mode.",
      sponsor: newSponsor,
    };
  }

  try {
    const supabase = getStoresSupabaseClient();
    if (!supabase) throw new Error("Supabase client is unavailable.");

    const { data, error } = await supabase
      .from("sponsors")
      .insert({
        name: sponsor.name,
        slug: sponsor.slug,
        description: sponsor.description ?? null,
        logo_url: sponsor.logoUrl ?? null,
        website_url: sponsor.websiteUrl ?? null,
        category: sponsor.category,
        tier: sponsor.tier,
        status: sponsor.status,
        contact_person: sponsor.contactPerson ?? null,
        email: sponsor.email ?? null,
        phone: sponsor.phone ?? null,
        sponsorship_amount: sponsor.sponsorshipAmount ?? null,
        currency: sponsor.currency,
        benefits: sponsor.benefits ?? [],
        contract_start: sponsor.contractStart,
        contract_end: sponsor.contractEnd ?? null,
        is_active: sponsor.isActive,
        display_order: sponsor.displayOrder,
      })
      .select("*")
      .single();

    if (error) throw error;

    const savedSponsor: Sponsor = {
      ...sponsor,
      id: data.id,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    sponsors = [...sponsors, savedSponsor];
    persist();
    notify();

    await logSponsorActivity("created", savedSponsor);

    return {
      success: true,
      message: "Sponsor added successfully.",
      sponsor: savedSponsor,
    };
  } catch (error: any) {
    console.error("Failed to add sponsor:", error);

    return {
      success: false,
      message: error.message || "Failed to save sponsor to the database.",
    };
  }
}

// UPDATE SPONSOR
export async function updateSponsor(sponsor: Sponsor) {
  hydrate();

  const existing = sponsors.find((s) => s.id === sponsor.id);
  if (!existing) {
    return { success: false, message: "Sponsor not found" };
  }

  if (isDemoMode()) {
    sponsors = sponsors.map((s) => (s.id === sponsor.id ? sponsor : s));
    persist();
    notify();

    return {
      success: true,
      message: "Sponsor updated successfully in demo mode.",
    };
  }

  try {
    const supabase = getStoresSupabaseClient();
    if (!supabase) throw new Error("Supabase client is unavailable.");

    const { data, error } = await supabase
      .from("sponsors")
      .update({
        name: sponsor.name,
        description: sponsor.description ?? null,
        logo_url: sponsor.logoUrl ?? null,
        website_url: sponsor.websiteUrl ?? null,
        category: sponsor.category,
        tier: sponsor.tier,
        status: sponsor.status,
        contact_person: sponsor.contactPerson ?? null,
        email: sponsor.email ?? null,
        phone: sponsor.phone ?? null,
        sponsorship_amount: sponsor.sponsorshipAmount ?? null,
        currency: sponsor.currency,
        benefits: sponsor.benefits ?? [],
        contract_start: sponsor.contractStart,
        contract_end: sponsor.contractEnd ?? null,
        is_active: sponsor.isActive,
        display_order: sponsor.displayOrder,
      })
      .eq("id", sponsor.id)
      .select("*")
      .single();

    if (error) throw error;

    const savedSponsor: Sponsor = {
      ...sponsor,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    sponsors = sponsors.map((s) => (s.id === sponsor.id ? savedSponsor : s));
    persist();
    notify();

    await logSponsorActivity("updated", savedSponsor);

    return { success: true, message: "Sponsor updated successfully." };
  } catch (error: any) {
    console.error("Failed to update sponsor:", error);

    return {
      success: false,
      message: error.message || "Failed to update sponsor in the database.",
    };
  }
}

// DELETE SPONSOR
export async function deleteSponsor(id: string) {
  hydrate();

  const existing = sponsors.find((s) => s.id === id);
  if (!existing) {
    return { success: false, message: "Sponsor not found" };
  }

  if (isDemoMode()) {
    sponsors = sponsors.filter((s) => s.id !== id);
    persist();
    notify();

    return {
      success: true,
      message: "Sponsor deleted successfully in demo mode.",
    };
  }

  try {
    const supabase = getStoresSupabaseClient();
    if (!supabase) throw new Error("Supabase client is unavailable.");

    const { error } = await supabase.from("sponsors").delete().eq("id", id);

    if (error) throw error;

    sponsors = sponsors.filter((s) => s.id !== id);
    persist();
    notify();

    await logSponsorActivity("deleted", existing);

    return { success: true, message: "Sponsor deleted successfully." };
  } catch (error: any) {
    console.error("Failed to delete sponsor:", error);

    return {
      success: false,
      message: error.message || "Failed to delete sponsor from the database.",
    };
  }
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
