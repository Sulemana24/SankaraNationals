"use client";

import { useEffect, useState } from "react";

import type { MediaItem } from "@/lib/types/media";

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

function hydrate() {
  if (typeof window === "undefined" || ready) return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    media = raw ? (JSON.parse(raw) as MediaItem[]) : [];
  } catch {
    media = [];
  }
  ready = true;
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

export function deleteMedia(id: string) {
  const index = media.findIndex((m) => m.id === id);
  if (index === -1) {
    return { success: false as const, message: "Media item not found." };
  }
  media = media.filter((m) => m.id !== id);
  persist();
  notify();
  return { success: true as const, message: "Media item deleted." };
}

export function addMedia(item: MediaItem) {
  const nextId = `MED-${Date.now()}`;
  media = [{ ...item, id: nextId }, ...media];
  persist();
  notify();
  return { success: true as const, message: "Media added." };
}

export function updateMedia(id: string, updates: Partial<MediaItem>) {
  const index = media.findIndex((m) => m.id === id);
  if (index === -1) {
    return { success: false as const, message: "Media item not found." };
  }
  media = media.map((m) => (m.id === id ? { ...m, ...updates, id } : m));
  persist();
  notify();
  return { success: true as const, message: "Media updated." };
}
