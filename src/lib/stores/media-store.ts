"use client";

import { useEffect, useState } from "react";
import type { MediaItem, MediaType } from "@/lib/types/media";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara.media.v1";

const DEFAULT_EVENT_TYPE = "other"; // matches media_galleries.event_type enum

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

/* ── Helpers ─────────────────────────────────────────── */

const toDbType = (t: MediaType) => t.toLowerCase();
const fromDbType = (t: string): MediaType =>
  (t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()) as MediaType;

function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "gallery"
  );
}

async function resolveGalleryId(
  supabase: ReturnType<typeof getStoresSupabaseClient>,
  folderName: string,
): Promise<string | null> {
  if (!supabase) return null;
  const title = folderName.trim() || "Uncategorized";

  const { data: existing, error: findError } = await supabase
    .from("media_galleries")
    .select("id")
    .eq("title", title)
    .maybeSingle();

  if (findError) {
    console.error("Gallery lookup failed", {
      message: findError.message,
      code: findError.code,
      details: findError.details,
      hint: findError.hint,
    });
    return null;
  }

  if (existing?.id) return existing.id;

  // slug is NOT NULL and likely unique → add a short random suffix
  const slug = `${slugify(title)}-${Math.random().toString(36).slice(2, 7)}`;

  const { data: created, error: createError } = await supabase
    .from("media_galleries")
    .insert({
      title,
      slug,
      event_type: DEFAULT_EVENT_TYPE,
      is_public: true,
    })
    .select("id")
    .single();

  if (createError) {
    console.error("Gallery create failed", {
      message: createError.message,
      code: createError.code,
      details: createError.details,
      hint: createError.hint,
    });
    return null;
  }

  return created?.id ?? null;
}

/* ── Hydrate ─────────────────────────────────────────── */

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
      .select(
        `
        *,
        gallery:media_galleries(*)
      `,
      )
      .order("created_at", { ascending: false });

    if (!error && data) {
      media = data.map((m: any) => ({
        id: m.id,
        name: m.title ?? m.id,
        description: m.description ?? undefined,
        type: fromDbType(m.type),
        url: m.url,
        folder: m.gallery?.title ?? "Uncategorized",
        sizeKb: undefined,
        uploadedBy: m.gallery?.id ?? "",
        uploadedAt: (m.created_at ?? "").slice(0, 10),
      }));
    }
  } catch (error) {
    console.error("Failed to load media from Supabase:", error);
  }

  notify();
}

/* ── Hooks ───────────────────────────────────────────── */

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

/* ── Mutations ───────────────────────────────────────── */

export function deleteMedia(id: string) {
  const index = media.findIndex((m) => m.id === id);
  if (index === -1) {
    return { success: false, message: "Media item not found." };
  }

  media.splice(index, 1);
  persist();
  notify();

  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("media_items")
        .delete()
        .eq("id", id)
        .then(({ error }: { error: any }) => {
          if (error) {
            console.error("Failed to sync media delete to Supabase", {
              message: error.message,
              code: error.code,
              details: error.details,
              hint: error.hint,
            });
          }
        });
    }
  }

  return { success: true, message: "Media item deleted." };
}

export function addMedia(item: MediaItem) {
  const newItem: MediaItem = { ...item, id: item.id ?? `MED-${Date.now()}` };

  media.unshift(newItem);
  persist();
  notify();

  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      (async () => {
        const galleryId = await resolveGalleryId(supabase, item.folder);
        if (!galleryId) {
          console.error(
            "Cannot insert media: gallery_id could not be resolved for",
            item.folder,
          );
          return;
        }

        const { data, error } = await supabase
          .from("media_items")
          .insert({
            gallery_id: galleryId,
            type: toDbType(item.type),
            url: item.url,
            thumbnail_url: null,
            title: item.name,
            description: item.description ?? "",
            created_at: item.uploadedAt
              ? new Date(`${item.uploadedAt}T00:00:00`).toISOString()
              : new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (error) {
          console.error("Supabase insert failed", {
            message: error.message,
            code: error.code,
            details: error.details,
            hint: error.hint,
          });
          return;
        }

        if (data) {
          const syncedItem: MediaItem = {
            ...newItem,
            id: data.id,
            type: fromDbType(data.type),
            uploadedAt: (data.created_at ?? item.uploadedAt).slice(0, 10),
          };
          media = media.map((m) => (m.id === newItem.id ? syncedItem : m));
          persist();
          notify();
        }
      })();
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

  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("media_items")
        .update({
          title: updates.name ?? media[index].name,
          description: updates.description ?? media[index].description ?? "",
          url: updates.url ?? media[index].url,
          type: toDbType(updates.type ?? media[index].type),
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .then(({ error }: { error: any }) => {
          if (error) {
            console.error("Failed to sync media update to Supabase", {
              message: error.message,
              code: error.code,
              details: error.details,
              hint: error.hint,
            });
          }
        });
    }
  }

  return { success: true, message: "Media updated." };
}
