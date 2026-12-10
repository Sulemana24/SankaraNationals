"use client";

import { useEffect, useState } from "react";

import type { Ticket } from "@/lib/types/ticket";

const STORAGE_KEY = "sankara.tickets.v1";

// Simple external store shape so hooks match the sponsor-store pattern.
let tickets: Ticket[] = [];
let ready = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

function persist() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}

function hydrate() {
  if (typeof window === "undefined" || ready) return;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    tickets = raw ? (JSON.parse(raw) as Ticket[]) : [];
  } catch {
    tickets = [];
  }

  ready = true;
  notify();
}

export function useTicketStoreReady() {
  const [isReady, setIsReady] = useState(ready);

  useEffect(() => {
    hydrate();
    const update = () => setIsReady(ready);
    listeners.add(update);
    update();
    return () => {
      listeners.delete(update);
    };
  }, []);

  return isReady;
}

export function useTickets() {
  const [value, setValue] = useState<Ticket[]>(tickets);

  useEffect(() => {
    hydrate();
    const update = () => setValue([...tickets]);
    listeners.add(update);
    update();
    return () => {
      listeners.delete(update);
    };
  }, []);

  return value;
}

export function deleteTicket(id: string) {
  const index = tickets.findIndex((t) => t.id === id);

  if (index === -1) {
    return { success: false as const, message: "Ticket not found." };
  }

  tickets = tickets.filter((t) => t.id !== id);
  persist();
  notify();

  return { success: true as const, message: "Ticket deleted." };
}
