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
  status: z.enum(["upcoming", "live", "completed", "postponed", "cancelled"]).default("upcoming"),
  home_score: z.number().int().min(0).optional(),
  away_score: z.number().int().min(0).optional(),
  referee: z.string().optional(),
  attendance: z.number().int().min(0).optional(),
  match_report: z.string().optional(),
  highlights_url: z.string().url().optional().or(z.literal("")),
});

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
    home_score: formData.get("home_score") ? parseInt(formData.get("home_score") as string) : undefined,
    away_score: formData.get("away_score") ? parseInt(formData.get("away_score") as string) : undefined,
    referee: formData.get("referee") || undefined,
    attendance: formData.get("attendance") ? parseInt(formData.get("attendance") as string) : undefined,
    match_report: formData.get("match_report") || undefined,
    highlights_url: formData.get("highlights_url") || undefined,
  };

  const result = matchSchema.safeParse(rawData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("matches")
    .insert(result.data)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/matches");
  revalidatePath("/admin/fixtures");
  revalidatePath("/fixtures");
  revalidatePath("/results");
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
    home_score: formData.get("home_score") ? parseInt(formData.get("home_score") as string) : undefined,
    away_score: formData.get("away_score") ? parseInt(formData.get("away_score") as string) : undefined,
    referee: formData.get("referee") || undefined,
    attendance: formData.get("attendance") ? parseInt(formData.get("attendance") as string) : undefined,
    match_report: formData.get("match_report") || undefined,
    highlights_url: formData.get("highlights_url") || undefined,
  };

  // Remove undefined values
  const cleanData = Object.fromEntries(
    Object.entries(rawData).filter(([, value]) => value !== undefined)
  );

  const result = matchSchema.partial().safeParse(cleanData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("matches")
    .update(result.data)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/matches");
  revalidatePath("/admin/fixtures");
  revalidatePath("/fixtures");
  revalidatePath("/results");
  revalidatePath(`/admin/matches/${id}`);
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

  const { error } = await supabase.from("matches").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/matches");
  revalidatePath("/admin/fixtures");
  revalidatePath("/fixtures");
  revalidatePath("/results");
  return { success: true };
}