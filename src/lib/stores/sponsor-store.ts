"use client";

import { useSyncExternalStore } from "react";
import { initialSponsors } from "@/lib/data/sponsors";
import type { Sponsor, SponsorStatus } from "@/lib/types/sponsor";

const STORAGE_KEY = "sankara-admin-sponsors-v1";

let sponsors: Sponsor[] = initialSponsors.map((sponsor) => ({ ...sponsor }));
let hydrated = false;

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return sponsors;
}

function getServerSnapshot() {
  return initialSponsors;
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

function hydrate() {
  if (hydrated || typeof window === "undefined") return;

  hydrated = true;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);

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
}

export function useSponsors() {
  const data = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useSyncExternalStore(
    subscribe,
    () => hydrated,
    () => false,
  );

  if (typeof window !== "undefined" && !hydrated) {
    hydrate();
  }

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
  return sponsors.find((sponsor) => sponsor.id === id);
}

export function addSponsor(
  data: Omit<Sponsor, "id" | "createdAt" | "updatedAt">,
) {
  const now = new Date().toISOString();

  const newSponsor: Sponsor = {
    ...data,
    id: `SPN-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
  };

  sponsors = [newSponsor, ...sponsors];

  if (!persist()) {
    sponsors = sponsors.filter((sponsor) => sponsor.id !== newSponsor.id);
    return {
      success: false,
      message: "Unable to save sponsor. Please check browser storage.",
    };
  }

  return {
    success: true,
    message: "Sponsor added successfully.",
    sponsor: newSponsor,
  };
}

export function updateSponsor(id: string, updates: Partial<Sponsor>) {
  const existing = getSponsorById(id);

  if (!existing) {
    return {
      success: false,
      message: "Sponsor not found.",
    };
  }

  const previous = sponsors;

  sponsors = sponsors.map((sponsor) =>
    sponsor.id === id
      ? {
          ...sponsor,
          ...updates,
          id: sponsor.id,
          createdAt: sponsor.createdAt,
          updatedAt: new Date().toISOString(),
        }
      : sponsor,
  );

  if (!persist()) {
    sponsors = previous;
    notify();

    return {
      success: false,
      message: "Unable to update sponsor. Please check browser storage.",
    };
  }

  return {
    success: true,
    message: "Sponsor updated successfully.",
  };
}

export function deleteSponsor(id: string) {
  const existing = getSponsorById(id);

  if (!existing) {
    return {
      success: false,
      message: "Sponsor not found.",
    };
  }

  const previous = sponsors;
  sponsors = sponsors.filter((sponsor) => sponsor.id !== id);

  if (!persist()) {
    sponsors = previous;
    notify();

    return {
      success: false,
      message: "Unable to delete sponsor. Please check browser storage.",
    };
  }

  return {
    success: true,
    message: "Sponsor deleted successfully.",
  };
}

export function updateSponsorStatus(id: string, status: SponsorStatus) {
  return updateSponsor(id, { status });
}

export function resetSponsorDemoData() {
  sponsors = initialSponsors.map((sponsor) => ({ ...sponsor }));
  persist();
}
