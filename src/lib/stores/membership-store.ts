"use client";

import { useSyncExternalStore } from "react";
import { initialMemberships } from "@/lib/data/memberships";
import type { Membership, MembershipStatus } from "@/lib/types/membership";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara-admin-memberships-v1";

let memberships: Membership[] = [...initialMemberships];
let initialized = false;
let hydrationPromise: Promise<void> | null = null;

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

function toDatabaseStatus(status: MembershipStatus): string {
  return status.toLowerCase();
}

function fromDatabaseStatus(status: string): MembershipStatus {
  const statuses: Record<string, MembershipStatus> = {
    active: "Active",
    pending: "Pending",
    expired: "Expired",
    suspended: "Suspended",
    cancelled: "Cancelled",
    rejected: "Pending",
  };

  return statuses[status.toLowerCase()] ?? "Pending";
}

function mapDatabaseMembership(m: any): Membership {
  return {
    id: m.id,
    memberNumber: m.member_number ?? "",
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
    status: fromDatabaseStatus(m.status),
    paymentStatus: m.payment_status ?? "Pending",
    membershipFee: Number(m.membership_fee ?? 0),
    amountPaid: Number(m.amount_paid ?? 0),
    startDate: m.start_date ?? "",
    expiryDate: m.expiry_date ?? "",
    photoUrl: m.photo_url ?? "",
    notes: m.notes ?? "",
    createdAt: m.created_at,
    updatedAt: m.updated_at,
  };
}

async function hydrate(): Promise<void> {
  if (initialized) return;
  if (hydrationPromise) return hydrationPromise;

  hydrationPromise = (async () => {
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

      initialized = true;
      notify();
      return;
    }

    const supabase = getStoresSupabaseClient();

    if (!supabase) {
      initialized = true;
      notify();
      return;
    }

    try {
      const { data, error } = await supabase
        .from("memberships")
        .select(
          `
          *,
          category:membership_categories(*)
        `,
        )
        .order("application_date", { ascending: false });

      if (error) {
        console.error("Failed to load memberships from Supabase:", error);
      } else {
        memberships = (data ?? []).map(mapDatabaseMembership);
      }
    } catch (error) {
      console.error("Failed to load memberships:", error);
    }

    initialized = true;
    notify();
  })();

  return hydrationPromise;
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (typeof window !== "undefined" && !initialized) {
    void hydrate();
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

export async function getMembershipById(id: string) {
  await hydrate();
  return memberships.find((member) => member.id === id);
}

async function getCategoryId(categoryName: string): Promise<string | null> {
  const supabase = getStoresSupabaseClient();

  if (!supabase) return null;

  const slug = categoryName.toLowerCase();

  const { data, error } = await supabase
    .from("membership_categories")
    .select("id")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error || !data) {
    console.error("Failed to find membership category:", error);
    return null;
  }

  return data.id;
}

function generateMemberNumber() {
  const year = new Date().getFullYear();
  const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`.slice(-8);

  return `SNK-${year}-${suffix}`;
}

function getDatabasePayload(data: Partial<Membership>, categoryId: string) {
  return {
    member_number: data.memberNumber,
    first_name: data.firstName?.trim() ?? "",
    last_name: data.lastName?.trim() ?? "",
    date_of_birth: data.dateOfBirth || null,
    gender: data.gender ?? "Other",
    email: data.email?.trim() ?? null,
    phone: data.phone?.trim() ?? null,
    address: data.address ?? null,
    city: data.city ?? null,
    region: data.region ?? null,
    category_id: categoryId,
    status: data.status ? toDatabaseStatus(data.status) : "pending",
    payment_status: data.paymentStatus ?? "Pending",
    membership_fee: Number(data.membershipFee ?? 0),
    amount_paid: Number(data.amountPaid ?? 0),
    start_date: data.startDate || null,
    expiry_date: data.expiryDate || null,
    photo_url: data.photoUrl || null,
    notes: data.notes || null,
  };
}

type MembershipActivityAction =
  | "created"
  | "updated"
  | "approved"
  | "activated"
  | "suspended"
  | "renewed"
  | "deleted";

async function logMembershipActivity(
  action: MembershipActivityAction,
  member: Membership,
  oldValues?: Record<string, unknown>,
  newValues?: Record<string, unknown>,
): Promise<boolean> {
  const supabase = getStoresSupabaseClient();

  if (!supabase) return false;

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      console.error("Could not identify administrator for activity log.");
      return false;
    }

    const { error } = await supabase.from("activity_logs").insert({
      user_id: user.id,
      action,
      entity_type: "membership",
      entity_id: member.id,
      old_values: oldValues ?? null,
      new_values: newValues ?? null,
    });

    if (error) {
      console.error("Membership activity logging failed:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Membership activity logging failed:", error);
    return false;
  }
}

function getMembershipActivityDetails(member: Membership) {
  return {
    member_number: member.memberNumber,
    first_name: member.firstName,
    last_name: member.lastName,
    category: member.category,
    status: member.status,
    payment_status: member.paymentStatus,
    membership_fee: member.membershipFee,
    amount_paid: member.amountPaid,
  };
}

export async function addMembership(
  data: Omit<Membership, "id" | "memberNumber" | "createdAt" | "updatedAt">,
) {
  await hydrate();

  const now = new Date().toISOString();
  const memberNumber = generateMemberNumber();

  const newMembership: Membership = {
    ...data,
    id: `MEM-${Date.now()}`,
    memberNumber,
    createdAt: now,
    updatedAt: now,
  };

  if (isDemoMode()) {
    memberships = [newMembership, ...memberships];
    persist();
    notify();

    return {
      success: true,
      message: "Membership added successfully (demo mode).",
      membership: newMembership,
    };
  }

  const supabase = getStoresSupabaseClient();

  if (!supabase) {
    return {
      success: false,
      message: "Supabase client is unavailable.",
    };
  }

  const categoryId = await getCategoryId(data.category);

  if (!categoryId) {
    return {
      success: false,
      message: `The ${data.category} membership category was not found or is inactive.`,
    };
  }

  const payload = getDatabasePayload({ ...data, memberNumber }, categoryId);

  const { data: saved, error } = await supabase
    .from("memberships")
    .insert({
      ...payload,
      approved_date: data.status === "Active" ? now : null,
    })
    .select(
      `
      *,
      category:membership_categories(*)
    `,
    )
    .single();

  if (error || !saved) {
    console.error("Failed to create membership:", error);

    return {
      success: false,
      message: error?.message ?? "Failed to save membership.",
    };
  }

  const savedMembership = mapDatabaseMembership(saved);

  await logMembershipActivity(
    "created",
    savedMembership,
    undefined,
    getMembershipActivityDetails(savedMembership),
  );

  memberships = [savedMembership, ...memberships];
  notify();

  return {
    success: true,
    message: "Membership added successfully.",
    membership: savedMembership,
  };
}

export async function updateMembership(
  id: string,
  updates: Partial<Membership>,
  activityAction?: MembershipActivityAction,
) {
  await hydrate();

  const existing = memberships.find((member) => member.id === id);

  if (!existing) {
    return {
      success: false,
      message: "Membership record not found.",
    };
  }

  if (isDemoMode()) {
    const updated: Membership = {
      ...existing,
      ...updates,
      id: existing.id,
      memberNumber: existing.memberNumber,
      updatedAt: new Date().toISOString(),
    };

    memberships = memberships.map((member) =>
      member.id === id ? updated : member,
    );

    persist();
    notify();

    return {
      success: true,
      message: "Membership updated successfully (demo mode).",
    };
  }

  const supabase = getStoresSupabaseClient();

  if (!supabase) {
    return {
      success: false,
      message: "Supabase client is unavailable.",
    };
  }

  const categoryName = updates.category ?? existing.category;
  const categoryId = await getCategoryId(categoryName);

  if (!categoryId) {
    return {
      success: false,
      message: `The ${categoryName} membership category was not found or is inactive.`,
    };
  }

  const merged: Membership = {
    ...existing,
    ...updates,
  };

  const payload = getDatabasePayload(merged, categoryId);

  const { data: saved, error } = await supabase
    .from("memberships")
    .update(payload)
    .eq("id", id)
    .select(
      `
      *,
      category:membership_categories(*)
    `,
    )
    .single();

  if (error || !saved) {
    console.error("Failed to update membership:", error);

    return {
      success: false,
      message: error?.message ?? "Failed to update membership.",
    };
  }

  const updatedMembership = mapDatabaseMembership(saved);

  // Determine the activity type from the membership status change.
  let action: MembershipActivityAction = activityAction ?? "updated";

  if (!activityAction && existing.status !== updatedMembership.status) {
    if (updatedMembership.status === "Active") {
      action = existing.status === "Pending" ? "approved" : "activated";
    } else if (updatedMembership.status === "Suspended") {
      action = "suspended";
    }
  }

  if (existing.status !== updatedMembership.status) {
    if (updatedMembership.status === "Active") {
      action = existing.status === "Pending" ? "approved" : "activated";
    } else if (updatedMembership.status === "Suspended") {
      action = "suspended";
    }
  }

  await logMembershipActivity(
    action,
    updatedMembership,
    getMembershipActivityDetails(existing),
    getMembershipActivityDetails(updatedMembership),
  );

  memberships = memberships.map((member) =>
    member.id === id ? updatedMembership : member,
  );

  notify();

  return {
    success: true,
    message: "Membership updated successfully.",
  };
}

export async function deleteMembership(id: string) {
  await hydrate();

  const exists = memberships.some((member) => member.id === id);

  if (!exists) {
    return {
      success: false,
      message: "Membership record not found.",
    };
  }

  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();

    if (!supabase) {
      return {
        success: false,
        message: "Supabase client is unavailable.",
      };
    }

    const { data: deleted, error } = await supabase
      .from("memberships")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error || !deleted) {
      console.error("Failed to delete membership:", error);

      return {
        success: false,
        message: error?.message ?? "Membership could not be deleted.",
      };
    }

    await logMembershipActivity(
      "deleted",
      memberships.find((member) => member.id === id)!,
      getMembershipActivityDetails(
        memberships.find((member) => member.id === id)!,
      ),
      undefined,
    );
  }

  memberships = memberships.filter((member) => member.id !== id);

  if (isDemoMode()) persist();

  notify();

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

export async function renewMembership(id: string, durationInMonths = 12) {
  const member = await getMembershipById(id);

  if (!member) {
    return {
      success: false,
      message: "Membership record not found.",
    };
  }

  const startDate = new Date();
  const expiryDate = new Date(startDate);
  expiryDate.setMonth(expiryDate.getMonth() + durationInMonths);

  return updateMembership(
    id,
    {
      status: "Active",
      startDate: startDate.toISOString().split("T")[0],
      expiryDate: expiryDate.toISOString().split("T")[0],
      paymentStatus:
        member.amountPaid >= member.membershipFee ? "Paid" : "Pending",
    },
    "renewed",
  );
}

export function resetMembershipDemoData() {
  memberships = [...initialMemberships];

  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }

  persist();
  notify();
}
