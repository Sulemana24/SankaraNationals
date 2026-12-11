"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const playerSchema = z.object({
  squad_number: z.number().int().min(1).max(99).optional(),
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  position: z.enum(["GK", "DEF", "MID", "FWD"]),
  nationality: z.string().min(1, "Nationality is required"),
  date_of_birth: z.string().min(1, "Date of birth is required"),
  height_cm: z.number().int().positive().optional(),
  weight_kg: z.number().int().positive().optional(),
  preferred_foot: z.enum(["left", "right", "both"]).default("right"),
  status: z.enum(["active", "injured", "suspended", "transferred", "loaned"]).default("active"),
  joined_date: z.string().min(1, "Joined date is required"),
  left_date: z.string().optional(),
  photo_url: z.string().url().optional().or(z.literal("")),
  biography: z.string().optional(),
});

export async function createPlayer(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    squad_number: formData.get("squad_number") ? parseInt(formData.get("squad_number") as string) : undefined,
    first_name: formData.get("first_name"),
    last_name: formData.get("last_name"),
    position: formData.get("position"),
    nationality: formData.get("nationality"),
    date_of_birth: formData.get("date_of_birth"),
    height_cm: formData.get("height_cm") ? parseInt(formData.get("height_cm") as string) : undefined,
    weight_kg: formData.get("weight_kg") ? parseInt(formData.get("weight_kg") as string) : undefined,
    preferred_foot: formData.get("preferred_foot") || "right",
    status: formData.get("status") || "active",
    joined_date: formData.get("joined_date"),
    left_date: formData.get("left_date") || undefined,
    photo_url: formData.get("photo_url") || undefined,
    biography: formData.get("biography") || undefined,
  };

  const result = playerSchema.safeParse(rawData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("players")
    .insert(result.data)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/players");
  revalidatePath("/players");
  return { success: true, player: data };
}

export async function updatePlayer(id: string, formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    squad_number: formData.get("squad_number") ? parseInt(formData.get("squad_number") as string) : undefined,
    first_name: formData.get("first_name"),
    last_name: formData.get("last_name"),
    position: formData.get("position"),
    nationality: formData.get("nationality"),
    date_of_birth: formData.get("date_of_birth"),
    height_cm: formData.get("height_cm") ? parseInt(formData.get("height_cm") as string) : undefined,
    weight_kg: formData.get("weight_kg") ? parseInt(formData.get("weight_kg") as string) : undefined,
    preferred_foot: formData.get("preferred_foot"),
    status: formData.get("status"),
    joined_date: formData.get("joined_date"),
    left_date: formData.get("left_date") || undefined,
    photo_url: formData.get("photo_url") || undefined,
    biography: formData.get("biography") || undefined,
  };

  // Remove undefined values
  const cleanData = Object.fromEntries(
    Object.entries(rawData).filter(([, value]) => value !== undefined)
  );

  const result = playerSchema.partial().safeParse(cleanData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("players")
    .update(result.data)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/players");
  revalidatePath("/players");
  revalidatePath(`/admin/players/${id}`);
  return { success: true, player: data };
}

export async function deletePlayer(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase.from("players").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/players");
  revalidatePath("/players");
  return { success: true };
}