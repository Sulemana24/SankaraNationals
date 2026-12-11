import { createClient } from "@/lib/supabase/server";
import type { Sponsor } from "@/lib/supabase/types";

export async function getSponsors(): Promise<Sponsor[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("sponsors")
    .select("*")
    .eq("is_active", true)
    .order("tier", { ascending: false })
    .order("display_order", { ascending: true });

  /* if (error) {
    console.error("Error fetching sponsors:", error);
    return [];
  } */

  return data || [];
}

export async function getSponsorsByCategory(
  category: string,
): Promise<Sponsor[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("sponsors")
    .select("*")
    .eq("category", category)
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Error fetching sponsors by category:", error);
    return [];
  }

  return data || [];
}

export async function getSponsorById(id: string): Promise<Sponsor | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("sponsors")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching sponsor:", error);
    return null;
  }

  return data;
}

export async function getSponsorsByTier(
  tier: "platinum" | "gold" | "silver" | "bronze",
): Promise<Sponsor[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("sponsors")
    .select("*")
    .eq("tier", tier)
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Error fetching sponsors by tier:", error);
    return [];
  }

  return data || [];
}
