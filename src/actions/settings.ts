"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const settingsSchema = z.object({
  club_name: z.string().min(1, "Club name is required"),
  club_short_name: z.string().min(1, "Short name is required"),
  club_tagline: z.string().optional(),
  logo_url: z.string().url().optional().or(z.literal("")),
  favicon_url: z.string().url().optional().or(z.literal("")),
  primary_color: z.string().min(1, "Primary color is required"),
  secondary_color: z.string().min(1, "Secondary color is required"),
  accent_color: z.string().min(1, "Accent color is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  postal_code: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  facebook_url: z.string().url().optional().or(z.literal("")),
  twitter_url: z.string().url().optional().or(z.literal("")),
  instagram_url: z.string().url().optional().or(z.literal("")),
  youtube_url: z.string().url().optional().or(z.literal("")),
  tiktok_url: z.string().url().optional().or(z.literal("")),
  linkedin_url: z.string().url().optional().or(z.literal("")),
  hero_headline: z.string().optional(),
  hero_subtext: z.string().optional(),
  hero_cta_text: z.string().optional(),
  hero_cta_link: z.string().optional(),
  footer_text: z.string().optional(),
});

export async function updateClubSettings(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    club_name: formData.get("club_name"),
    club_short_name: formData.get("club_short_name"),
    club_tagline: formData.get("club_tagline") || undefined,
    logo_url: formData.get("logo_url") || undefined,
    favicon_url: formData.get("favicon_url") || undefined,
    primary_color: formData.get("primary_color"),
    secondary_color: formData.get("secondary_color"),
    accent_color: formData.get("accent_color"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    address: formData.get("address") || undefined,
    city: formData.get("city") || undefined,
    country: formData.get("country") || undefined,
    postal_code: formData.get("postal_code") || undefined,
    latitude: formData.get("latitude") ? parseFloat(formData.get("latitude") as string) : undefined,
    longitude: formData.get("longitude") ? parseFloat(formData.get("longitude") as string) : undefined,
    facebook_url: formData.get("facebook_url") || undefined,
    twitter_url: formData.get("twitter_url") || undefined,
    instagram_url: formData.get("instagram_url") || undefined,
    youtube_url: formData.get("youtube_url") || undefined,
    tiktok_url: formData.get("tiktok_url") || undefined,
    linkedin_url: formData.get("linkedin_url") || undefined,
    hero_headline: formData.get("hero_headline") || undefined,
    hero_subtext: formData.get("hero_subtext") || undefined,
    hero_cta_text: formData.get("hero_cta_text") || undefined,
    hero_cta_link: formData.get("hero_cta_link") || undefined,
    footer_text: formData.get("footer_text") || undefined,
  };

  // Remove undefined values
  const cleanData = Object.fromEntries(
    Object.entries(rawData).filter(([, value]) => value !== undefined)
  );

  const result = settingsSchema.partial().safeParse(cleanData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  // Get existing settings ID
  const { data: existing } = await supabase
    .from("club_settings")
    .select("id")
    .limit(1)
    .single();

  if (!existing) {
    return { error: "Club settings not found" };
  }

  const { data, error } = await supabase
    .from("club_settings")
    .update(result.data)
    .eq("id", existing.id)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/settings");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/contact");
  return { success: true, settings: data };
}