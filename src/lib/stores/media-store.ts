"use client";

import { useEffect, useState } from "react";
import type { MediaItem, MediaType } from "@/lib/types/media";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara.media.v1";

let media: MediaItem[] = [];
let ready = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

function persist() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(media));
}

async function hydrate() {
  if (typeof window === "undefined" || ready) return;

  ready = true;

  if (isDemoMode()) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      media = raw ? (JSON.parse(raw) as MediaItem[]) : [];
    } catch {
      media = [];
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
      .from("media_items")
      .select(`
        *,
        gallery:media_galleries(*)
      `)
      .order("created_at", { ascending: false });

    if (!error && data) {
      media = data.map((m: any) => ({
        id: m.id,
        name: m.title ?? m.id,
        type: m.type,
        url: m.url,
        folder: m.gallery?.title ?? "Uncategorized",
        sizeKb: undefined,
        uploadedBy: m.gallery?.id ?? "",
        uploadedAt: m.created_at,
      }));
    }
  } catch (error) {
    console.error("Failed to load media from Supabase:", error);
  }

  notify();
}

export function useMediaStoreReady() {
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

export function useMedia() {
  const [value, setValue] = useState<MediaItem[]>(media);
  useEffect(() => {
    hydrate();
    const update = () => setValue([...media]);
    listeners.add(update);
    update();
    return () => {
      listeners.delete(update);
    };
  }, []);
  return value;
}

// Synchronous API for UI - fires Supabase sync in background
export function deleteMedia(id: string) {
  const index = media.findIndex((m) => m.id === id);
  if (index === -1) {
    return { success: false, message: "Media item not found." };
  }

  media.splice(index, 1);
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase.from("media_items").delete().eq("id", id).then(({ error }: { error: any }) => {
        if (error) {
          console.error("Failed to sync media delete to Supabase:", error);
        }
      });
    }
  }

  return { success: true, message: "Media item deleted." };
}

export function addMedia(item: MediaItem) {
  const newItem = { ...item, id: item.id ?? `MED-${Date.now()}` };

  media.unshift(newItem);
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("media_items")
        .insert({
          gallery_id: item.folder, // should be gallery ID
          type: item.type,
          url: item.url,
          thumbnail_url: null,
          title: item.name,
          description: "",
        })
        .select()
        .single()
        .then(({ data, error }: { data: any; error: any }) => {
          if (!error && data) {
            const syncedItem = { ...newItem, id: data.id };
            media = media.map((m) => (m.id === item.id ? syncedItem : m));
            persist();
            notify();
          }
        });
    }
  }

  return { success: true, message: "Media added.", item: newItem };
}

export function updateMedia(id: string, updates: Partial<MediaItem>) {
  const index = media.findIndex((m) => m.id === id);
  if (index === -1) {
    return { success: false, message: "Media item not found." };
  }

  media[index] = { ...media[index], ...updates, id };
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("media_items")
        .update({
          title: updates.name ?? media[index].name,
          description: updates.folder ?? "",
        })
        .eq("id", id)
        .then(({ error }: { error: any }) => {
          if (error) {
            console.error("Failed to sync media update to Supabase:", error);
          }
        });
    }
  }

  return { success: true, message: "Media updated." };
}