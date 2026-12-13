"use client";

import { useEffect, useState } from "react";
import type { Ticket, TicketCategory, TicketStatus } from "@/lib/types/ticket";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara.tickets.v1";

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

async function hydrate() {
  if (typeof window === "undefined" || ready) return;

  ready = true;

  if (isDemoMode()) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      tickets = raw ? (JSON.parse(raw) as Ticket[]) : [];
    } catch {
      tickets = [];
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
      .from("tickets")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      tickets = data.map((t: any) => ({
        id: t.id,
        title: t.title,
        category: t.category,
        status: t.status,
        fixture: t.fixture_id ?? "",
        venue: t.venue ?? "",
        matchDate: t.match_date ?? "",
        salesEnd: t.sales_end ?? "",
        price: t.price ?? 0,
        currency: t.currency ?? "GHS",
        quantity: t.quantity ?? 0,
        sold: t.sold ?? 0,
        createdAt: t.created_at,
        updatedAt: t.updated_at,
      }));
    }
  } catch (error) {
    console.error("Failed to load tickets from Supabase:", error);
  }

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

// Synchronous API for UI - fires Supabase sync in background
export function deleteTicket(id: string) {
  const index = tickets.findIndex((t) => t.id === id);
  if (index === -1) {
    return { success: false, message: "Ticket not found." };
  }

  tickets.splice(index, 1);
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase.from("tickets").delete().eq("id", id).then(({ error }: { error: any }) => {
        if (error) {
          console.error("Failed to sync ticket delete to Supabase:", error);
        }
      });
    }
  }

  return { success: true, message: "Ticket deleted." };
}

export function addTicket(ticket: Ticket) {
  hydrate();

  const newTicket = { ...ticket, id: ticket.id ?? `TKT-${Date.now()}` };

  tickets.unshift(newTicket);
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("tickets")
        .insert({
          title: ticket.title,
          category: ticket.category,
          status: ticket.status,
          fixture_id: ticket.fixture ?? null,
          venue: ticket.venue ?? null,
          match_date: ticket.matchDate ?? null,
          sales_end: ticket.salesEnd ?? null,
          price: ticket.price ?? 0,
          currency: ticket.currency ?? "GHS",
          quantity: ticket.quantity ?? 0,
          sold: ticket.sold ?? 0,
        })
        .select()
        .single()
        .then(({ data, error }: { data: any; error: any }) => {
          if (!error && data) {
            const syncedTicket = { ...newTicket, id: data.id };
            tickets = tickets.map((t) => (t.id === ticket.id ? syncedTicket : t));
            persist();
            notify();
          }
        });
    }
  }

  return { success: true, message: "Ticket added.", ticket: newTicket };
}

export function updateTicket(id: string, updates: Partial<Ticket>) {
  const index = tickets.findIndex((t) => t.id === id);
  if (index === -1) {
    return { success: false, message: "Ticket not found." };
  }

  tickets[index] = { ...tickets[index], ...updates, id };
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("tickets")
        .update({
          title: updates.title ?? tickets[index].title,
          category: updates.category ?? tickets[index].category,
          status: updates.status ?? tickets[index].status,
          fixture_id: updates.fixture ?? tickets[index].fixture,
          venue: updates.venue ?? tickets[index].venue,
          match_date: updates.matchDate ?? tickets[index].matchDate,
          sales_end: updates.salesEnd ?? tickets[index].salesEnd,
          price: updates.price ?? tickets[index].price,
          currency: updates.currency ?? tickets[index].currency,
          quantity: updates.quantity ?? tickets[index].quantity,
          sold: updates.sold ?? tickets[index].sold,
        })
        .eq("id", id)
        .then(({ error }: { error: any }) => {
          if (error) {
            console.error("Failed to sync ticket update to Supabase:", error);
          }
        });
    }
  }

  return { success: true, message: "Ticket updated." };
}