"use client";

import { useSyncExternalStore } from "react";
import { initialMemberships } from "@/lib/data/memberships";
import type { Membership, MembershipStatus, MembershipPaymentStatus } from "@/lib/types/membership";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara-admin-memberships-v1";

let memberships: Membership[] = [...initialMemberships];
let initialized = false;

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function persist() {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memberships));
  } catch (error) {
    console.error("Failed to save memberships:", error);
  }
}

async function hydrate() {
  if (initialized || typeof window === "undefined") return;

  initialized = true;

  if (isDemoMode()) {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          memberships = parsed as Membership[];
        }
      } else {
        persist();
      }
    } catch (error) {
      console.error("Failed to load memberships:", error);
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
      .from("memberships")
      .select(`
        *,
        category:membership_categories(*)
      `)
      .order("application_date", { ascending: false });

    if (!error && data) {
      memberships = data.map((m: any) => ({
        id: m.id,
        memberNumber: m.member_number ?? `MEM-${m.id.slice(-6)}`,
        firstName: m.first_name ?? "",
        lastName: m.last_name ?? "",
        dateOfBirth: m.date_of_birth ?? "",
        gender: m.gender ?? "Other",
        email: m.email ?? "",
        phone: m.phone ?? "",
        address: m.address ?? "",
        city: m.city ?? "",
        region: m.region ?? "",
        category: m.category?.name ?? "Adult",
        status: m.status,
        paymentStatus: m.payment_status ?? "Pending",
        membershipFee: m.membership_fee ?? 0,
        amountPaid: m.amount_paid ?? 0,
        startDate: m.start_date ?? "",
        expiryDate: m.expiry_date ?? "",
        photoUrl: m.photo_url ?? "",
        notes: m.notes ?? "",
        createdAt: m.created_at,
        updatedAt: m.updated_at,
      }));
    }
  } catch (error) {
    console.error("Failed to load memberships from Supabase:", error);
  }

  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (typeof window !== "undefined" && !initialized) {
    hydrate();
  }

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return memberships;
}

function getServerSnapshot() {
  return initialMemberships;
}

export function useMemberships() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useMembershipStoreReady() {
  return initialized;
}

export function getMembershipById(id: string) {
  hydrate();
  return memberships.find((member) => member.id === id);
}

// Synchronous API for UI - fires Supabase sync in background
export function addMembership(
  data: Omit<Membership, "id" | "memberNumber" | "createdAt" | "updatedAt">,
) {
  hydrate();

  const now = new Date().toISOString();
  const year = new Date().getFullYear();
  const memberNumber = `SNK-${year}-${String(memberships.length + 1).padStart(3, "0")}`;

  const newMembership: Membership = {
    ...data,
    id: `MEM-${Date.now()}`,
    memberNumber,
    createdAt: now,
    updatedAt: now,
  };

  memberships = [newMembership, ...memberships];
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("memberships")
        .insert({
          user_id: data.email, // temporary, should use actual user ID
          category_id: data.category, // should be category ID
          status: data.status,
          application_date: now,
          approved_date: data.status === "Active" ? now : null,
          expiry_date: data.expiryDate ?? null,
          payment_reference: data.paymentStatus === "Paid" ? `PAY-${Date.now()}` : null,
        })
        .select()
        .single()
        .then(({ data: supaData, error }: { data: any; error: any }) => {
          if (!error && supaData) {
            const syncedMembership = { ...newMembership, id: supaData.id };
            memberships = memberships.map((m) =>
              m.id === newMembership.id ? syncedMembership : m
            );
            persist();
            notify();
          }
        });
    }
  }

  return {
    success: true,
    message: "Membership added successfully.",
    membership: newMembership,
  };
}

export function updateMembership(id: string, updates: Partial<Membership>) {
  hydrate();

  const existing = memberships.find((member) => member.id === id);

  if (!existing) {
    return {
      success: false,
      message: "Membership record not found.",
    };
  }

  memberships = memberships.map((member) =>
    member.id === id
      ? {
          ...member,
          ...updates,
          id: member.id,
          memberNumber: member.memberNumber,
          updatedAt: new Date().toISOString(),
        }
      : member,
  );

  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("memberships")
        .update({
          status: updates.status ?? existing.status,
          expiry_date: updates.expiryDate ?? existing.expiryDate,
          amount_paid: updates.amountPaid ?? existing.amountPaid,
        })
        .eq("id", id)
        .then(({ error }: { error: any }) => {
          if (error) {
            console.error("Failed to sync membership update to Supabase:", error);
          }
        });
    }
  }

  return {
    success: true,
    message: "Membership updated successfully.",
  };
}

export function deleteMembership(id: string) {
  hydrate();

  const exists = memberships.some((member) => member.id === id);

  if (!exists) {
    return {
      success: false,
      message: "Membership record not found.",
    };
  }

  memberships = memberships.filter((member) => member.id !== id);
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase.from("memberships").delete().eq("id", id).then(({ error }: { error: any }) => {
        if (error) {
          console.error("Failed to sync membership delete to Supabase:", error);
        }
      });
    }
  }

  return {
    success: true,
    message: "Membership deleted successfully.",
  };
}

export function approveMembership(id: string) {
  return updateMembership(id, {
    status: "Active",
  });
}

export function suspendMembership(id: string) {
  return updateMembership(id, {
    status: "Suspended",
  });
}

export function activateMembership(id: string) {
  return updateMembership(id, {
    status: "Active",
  });
}

export function renewMembership(id: string, durationInMonths = 12) {
  const member = getMembershipById(id);

  if (!member) {
    return {
      success: false,
      message: "Membership record not found.",
    };
  }

  const startDate = new Date();
  const expiryDate = new Date(startDate);
  expiryDate.setMonth(expiryDate.getMonth() + durationInMonths);

  return updateMembership(id, {
    status: "Active",
    startDate: startDate.toISOString().split("T")[0],
    expiryDate: expiryDate.toISOString().split("T")[0],
    paymentStatus:
      member.amountPaid >= member.membershipFee ? "Paid" : "Pending",
  });
}

export function resetMembershipDemoData() {
  memberships = [...initialMemberships];

  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }

  persist();
  notify();
}