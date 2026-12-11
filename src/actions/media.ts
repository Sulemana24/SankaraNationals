"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const gallerySchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional(),
  cover_image_url: z.string().url().optional().or(z.literal("")),
  event_type: z.enum(["match", "training", "event", "community", "other"]).default("other"),
  event_date: z.string().optional(),
  match_id: z.string().uuid().optional(),
  season_id: z.string().uuid().optional(),
  is_public: z.boolean().default(true),
});

const mediaItemSchema = z.object({
  gallery_id: z.string().uuid(),
  type: z.enum(["image", "video"]).default("image"),
  url: z.string().min(1, "URL is required"),
  thumbnail_url: z.string().url().optional().or(z.literal("")),
  title: z.string().optional(),
  description: z.string().optional(),
  display_order: z.number().int().default(0),
});

export async function createGallery(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    cover_image_url: formData.get("cover_image_url") || undefined,
    event_type: formData.get("event_type") || "other",
    event_date: formData.get("event_date") || undefined,
    match_id: formData.get("match_id") || undefined,
    season_id: formData.get("season_id") || undefined,
    is_public: formData.get("is_public") === "true",
  };

  const result = gallerySchema.safeParse(rawData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("media_galleries")
    .insert(result.data)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/media");
  revalidatePath("/media");
  return { success: true, gallery: data };
}

export async function updateGallery(id: string, formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    cover_image_url: formData.get("cover_image_url") || undefined,
    event_type: formData.get("event_type"),
    event_date: formData.get("event_date") || undefined,
    match_id: formData.get("match_id") || undefined,
    season_id: formData.get("season_id") || undefined,
    is_public: formData.get("is_public") === "true",
  };

  // Remove undefined values
  const cleanData = Object.fromEntries(
    Object.entries(rawData).filter(([, value]) => value !== undefined)
  );

  const result = gallerySchema.partial().safeParse(cleanData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("media_galleries")
    .update(result.data)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/media");
  revalidatePath("/media");
  revalidatePath(`/admin/media/${id}`);
  return { success: true, gallery: data };
}

export async function deleteGallery(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase.from("media_galleries").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/media");
  revalidatePath("/media");
  return { success: true };
}

export async function createMediaItem(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    gallery_id: formData.get("gallery_id"),
    type: formData.get("type") || "image",
    url: formData.get("url"),
    thumbnail_url: formData.get("thumbnail_url") || undefined,
    title: formData.get("title") || undefined,
    description: formData.get("description") || undefined,
    display_order: formData.get("display_order") ? parseInt(formData.get("display_order") as string) : 0,
  };

  const result = mediaItemSchema.safeParse(rawData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("media_items")
    .insert(result.data)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/media");
  return { success: true, item: data };
}

export async function updateMediaItem(id: string, formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    gallery_id: formData.get("gallery_id"),
    type: formData.get("type"),
    url: formData.get("url"),
    thumbnail_url: formData.get("thumbnail_url") || undefined,
    title: formData.get("title") || undefined,
    description: formData.get("description") || undefined,
    display_order: formData.get("display_order") ? parseInt(formData.get("display_order") as string) : undefined,
  };

  // Remove undefined values
  const cleanData = Object.fromEntries(
    Object.entries(rawData).filter(([, value]) => value !== undefined)
  );

  const result = mediaItemSchema.partial().safeParse(cleanData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("media_items")
    .update(result.data)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/media");
  return { success: true, item: data };
}

export async function deleteMediaItem(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase.from("media_items").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/media");
  return { success: true };
}