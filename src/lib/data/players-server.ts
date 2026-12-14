import { createClient } from "@/lib/supabase/server";
import type { Player, PlayerStatistics } from "@/lib/supabase/types";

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

  if (error) {
    console.error("Error fetching featured players:", error);
    return [];
  }

  return data || [];
}

export interface PlayerSeasonStatRow extends PlayerStatistics {
  season: { name: string } | null;
  competition: { name: string; short_name: string } | null;
}

export async function getPlayerStatistics(
  playerId: string,
): Promise<PlayerSeasonStatRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("player_statistics")
    .select(
      `
      *,
      season:seasons(name),
      competition:competitions(name, short_name)
    `,
    )
    .eq("player_id", playerId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching player statistics:", error);
    return [];
  }

  return data || [];
}
