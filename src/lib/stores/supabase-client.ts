"use client";

import { createBrowserClient } from "@supabase/ssr";

let cachedClient: any = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getStoresSupabaseClient(): any {
  if (typeof window === "undefined") return null;
  if (!cachedClient) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      console.warn("[Stores] Supabase env vars not set, using demo mode");
      return null;
    }
    cachedClient = createBrowserClient(url, key);
  }
  return cachedClient;
}

export function isDemoMode() {
  return typeof window === "undefined" || !getStoresSupabaseClient();
}