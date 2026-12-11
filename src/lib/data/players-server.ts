import { createClient } from "@/lib/supabase/server";
import type { Player } from "@/lib/supabase/types";

export async function getPlayers(): Promise<Player[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("players")
    .select("*")
    .order("squad_number", { ascending: true });

  if (error) {
    console.error("Error fetching players:", error);
    return [];
  }

  return data || [];
}

export async function getActivePlayers(): Promise<Player[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("players")
    .select("*")
    .eq("status", "active")
    .order("squad_number", { ascending: true });

  if (error) {
    console.error("Error fetching active players:", error);
    return [];
  }

  return data || [];
}

export async function getPlayerById(id: string): Promise<Player | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("players")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching player:", error);
    return null;
  }

  return data;
}

export async function getPlayersByPosition(
  position: "GK" | "DEF" | "MID" | "FWD",
): Promise<Player[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("players")
    .select("*")
    .eq("position", position)
    .eq("status", "active")
    .order("squad_number", { ascending: true });

  if (error) {
    console.error("Error fetching players by position:", error);
    return [];
  }

  return data || [];
}

export async function getFeaturedPlayers(limit = 6): Promise<Player[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("players")
    .select("*")
    .eq("status", "active")
    .order("appearances", { ascending: false })
    .limit(limit);

  /* if (error) {
    console.error("Error fetching featured players:", {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
    });
    return [];
  } */

  return data || [];
}
