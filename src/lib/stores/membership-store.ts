"use client";

import { useSyncExternalStore } from "react";
import { initialMemberships } from "@/lib/data/memberships";
import type { Membership } from "@/lib/types/membership";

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

function hydrate() {
  if (typeof window === "undefined" || initialized) return;

  initialized = true;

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
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return initialized;
}

export function getMembershipById(id: string) {
  return memberships.find((member) => member.id === id);
}

export function addMembership(
  data: Omit<Membership, "id" | "memberNumber" | "createdAt" | "updatedAt">,
) {
  const now = new Date().toISOString();
  const year = new Date().getFullYear();

  const memberNumber = `SNK-${year}-${String(memberships.length + 1).padStart(
    3,
    "0",
  )}`;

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

  return {
    success: true,
    message: "Membership added successfully.",
    membership: newMembership,
  };
}

export function updateMembership(id: string, updates: Partial<Membership>) {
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

  return {
    success: true,
    message: "Membership updated successfully.",
  };
}

export function deleteMembership(id: string) {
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
