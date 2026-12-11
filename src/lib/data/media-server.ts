import { createClient } from "@/lib/supabase/server";
import type { MediaGallery, MediaItem } from "@/lib/supabase/types";

export async function getMediaGalleries(
  options: {
    isPublic?: boolean;
    eventType?: "match" | "training" | "event" | "community" | "other";
    seasonId?: string;
    matchId?: string;
    limit?: number;
  } = {}
): Promise<MediaGallery[]> {
  const supabase = await createClient();

  let query = supabase
    .from("media_galleries")
    .select("*")
    .order("created_at", { ascending: false });

  if (options.isPublic !== undefined) {
    query = query.eq("is_public", options.isPublic);
  }
  if (options.eventType) {
    query = query.eq("event_type", options.eventType);
  }
  if (options.seasonId) {
    query = query.eq("season_id", options.seasonId);
  }
  if (options.matchId) {
    query = query.eq("match_id", options.matchId);
  }
  if (options.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching media galleries:", error);
    return [];
  }

  return data || [];
}

export async function getMediaGalleryById(id: string): Promise<(MediaGallery & { media_items: MediaItem[] }) | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("media_galleries")
    .select(`
      *,
      media_items(*)
    `)
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching media gallery:", error);
    return null;
  }

  return data;
}

export async function getMediaItems(galleryId: string): Promise<MediaItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("media_items")
    .select("*")
    .eq("gallery_id", galleryId)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Error fetching media items:", error);
    return [];
  }

  return data || [];
}