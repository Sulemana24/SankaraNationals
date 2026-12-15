"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const matchSchema = z.object({
  competition_id: z.string().uuid(),
  season_id: z.string().uuid(),
  home_team_id: z.string().uuid(),
  away_team_id: z.string().uuid(),
  match_date: z.string().min(1, "Match date is required"),
  kickoff_time: z.string().min(1, "Kickoff time is required"),
  venue: z.string().optional(),
  status: z
    .enum(["upcoming", "live", "completed", "postponed", "cancelled"])
    .default("upcoming"),
  home_score: z.number().int().min(0).optional(),
  away_score: z.number().int().min(0).optional(),
  referee: z.string().optional(),
  attendance: z.number().int().min(0).optional(),
  match_report: z.string().optional(),
  highlights_url: z.string().url().optional().or(z.literal("")),
});

async function logMatchActivity(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  action: "created" | "updated" | "deleted",
  matchId: string,
  oldValues: Record<string, unknown> | null,
  newValues: Record<string, unknown> | null,
) {
  try {
    const { error } = await supabase.from("activity_logs").insert({
      user_id: userId,
      action,
      entity_type: "match",
      entity_id: matchId,
      old_values: oldValues,
      new_values: newValues,
    });

    if (error) {
      console.error("Failed to log match activity:", error);
    }
  } catch (error) {
    console.error("Match activity logging failed:", error);
  }
}

function revalidateMatchPages(id?: string) {
  revalidatePath("/admin/matches");
  revalidatePath("/admin/fixtures");
  revalidatePath("/fixtures");
  revalidatePath("/results");

  if (id) {
    revalidatePath(`/admin/matches/${id}`);
  }
}

export async function createMatch(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    competition_id: formData.get("competition_id"),
    season_id: formData.get("season_id"),
    home_team_id: formData.get("home_team_id"),
    away_team_id: formData.get("away_team_id"),
    match_date: formData.get("match_date"),
    kickoff_time: formData.get("kickoff_time"),
    venue: formData.get("venue") || undefined,
    status: formData.get("status") || "upcoming",
    home_score: formData.get("home_score")
      ? parseInt(formData.get("home_score") as string, 10)
      : undefined,
    away_score: formData.get("away_score")
      ? parseInt(formData.get("away_score") as string, 10)
      : undefined,
    referee: formData.get("referee") || undefined,
    attendance: formData.get("attendance")
      ? parseInt(formData.get("attendance") as string, 10)
      : undefined,
    match_report: formData.get("match_report") || undefined,
    highlights_url: formData.get("highlights_url") || undefined,
  };

  const result = matchSchema.safeParse(rawData);

  if (!result.success) {
    return {
      error: "Invalid data",
      issues: result.error.flatten().fieldErrors,
    };
  }

  const { data, error } = await supabase
    .from("matches")
    .insert(result.data)
    .select()
    .single();

  if (error) {
    console.error("Failed to create match:", error);
    return { error: error.message };
  }

  if (!data) {
    return { error: "The match was not returned after saving." };
  }

  await logMatchActivity(
    supabase,
    user.id,
    "created",
    data.id,
    null,
    result.data,
  );

  revalidateMatchPages();

  return { success: true, match: data };
}

export async function updateMatch(id: string, formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    competition_id: formData.get("competition_id"),
    season_id: formData.get("season_id"),
    home_team_id: formData.get("home_team_id"),
    away_team_id: formData.get("away_team_id"),
    match_date: formData.get("match_date"),
    kickoff_time: formData.get("kickoff_time"),
    venue: formData.get("venue") || undefined,
    status: formData.get("status"),
    home_score: formData.get("home_score")
      ? parseInt(formData.get("home_score") as string, 10)
      : undefined,
    away_score: formData.get("away_score")
      ? parseInt(formData.get("away_score") as string, 10)
      : undefined,
    referee: formData.get("referee") || undefined,
    attendance: formData.get("attendance")
      ? parseInt(formData.get("attendance") as string, 10)
      : undefined,
    match_report: formData.get("match_report") || undefined,
    highlights_url: formData.get("highlights_url") || undefined,
  };

  const cleanData = Object.fromEntries(
    Object.entries(rawData).filter(([, value]) => value !== undefined),
  );

  const result = matchSchema.partial().safeParse(cleanData);

  if (!result.success) {
    return {
      error: "Invalid data",
      issues: result.error.flatten().fieldErrors,
    };
  }

  const { data: oldMatch, error: fetchError } = await supabase
    .from("matches")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !oldMatch) {
    return { error: fetchError?.message || "Match not found." };
  }

  const { data, error } = await supabase
    .from("matches")
    .update(result.data)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Failed to update match:", error);
    return { error: error.message };
  }

  if (!data) {
    return { error: "The updated match was not returned." };
  }

  await logMatchActivity(supabase, user.id, "updated", id, oldMatch, data);

  revalidateMatchPages(id);

  return { success: true, match: data };
}

export async function deleteMatch(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { data: oldMatch, error: fetchError } = await supabase
    .from("matches")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !oldMatch) {
    return { error: fetchError?.message || "Match not found." };
  }

  const { data, error } = await supabase
    .from("matches")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Failed to delete match:", error);
    return { error: error.message };
  }

  if (!data) {
    return { error: "The match was not deleted." };
  }

  await logMatchActivity(supabase, user.id, "deleted", id, oldMatch, null);

  revalidateMatchPages();

  return { success: true };
}
