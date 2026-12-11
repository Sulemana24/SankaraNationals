import { createClient } from "@/lib/supabase/server";
import type { ClubSettings } from "@/lib/supabase/types";

export async function getClubSettings(): Promise<ClubSettings | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("club_settings")
    .select("*")
    .limit(1)
    .single();

  /* if (error) {
    if (error.code !== "PGRST116") {
      console.error("Error fetching club settings:", error);
    }
    return null;
  } */

  return data;
}

export async function updateClubSettings(
  settings: Partial<ClubSettings>,
): Promise<{ success: boolean; settings?: ClubSettings; message: string }> {
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("club_settings")
    .select("id")
    .limit(1)
    .single();

  if (!existing) {
    return { success: false, message: "Club settings not found" };
  }

  const { data, error } = await supabase
    .from("club_settings")
    .update(settings)
    .eq("id", existing.id)
    .select()
    .single();

  if (error) {
    console.error("Error updating club settings:", error);
    return { success: false, message: "Failed to update club settings" };
  }

  return {
    success: true,
    settings: data,
    message: "Club settings updated successfully",
  };
}
