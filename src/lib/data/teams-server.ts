import { createClient } from "@/lib/supabase/server";
import type { Team } from "@/lib/supabase/types";

export async function getTeams(): Promise<Team[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("teams")
    .select("*")
    .order("name", { ascending: true });

  /*  if (error) {
    console.error("Error fetching teams:", error);
    return [];
  } */

  return data || [];
}

export async function getOurClub(): Promise<Team | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("teams")
    .select("*")
    .eq("is_our_club", true)
    .single();

  /*  if (error) {
    if (error.code !== "PGRST116") {
      console.error("Error fetching our club:", error);
    }
    return null;
  } */

  return data;
}

export async function getTeamById(id: string): Promise<Team | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("teams")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching team:", error);
    return null;
  }

  return data;
}

export async function getOpponents(): Promise<Team[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("teams")
    .select("*")
    .eq("is_our_club", false)
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching opponents:", error);
    return [];
  }

  return data || [];
}
