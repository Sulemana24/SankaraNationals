"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const sponsorSchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional(),
  logo_url: z.string().url().optional().or(z.literal("")),
  website_url: z.string().url().optional().or(z.literal("")),
  category: z.enum(["main", "official", "media", "technical", "community"]).default("official"),
  tier: z.enum(["platinum", "gold", "silver", "bronze"]).default("bronze"),
  contract_start: z.string().min(1, "Contract start date is required"),
  contract_end: z.string().optional(),
  is_active: z.boolean().default(true),
  display_order: z.number().int().default(0),
});

export async function createSponsor(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    logo_url: formData.get("logo_url") || undefined,
    website_url: formData.get("website_url") || undefined,
    category: formData.get("category") || "official",
    tier: formData.get("tier") || "bronze",
    contract_start: formData.get("contract_start"),
    contract_end: formData.get("contract_end") || undefined,
    is_active: formData.get("is_active") === "true",
    display_order: formData.get("display_order") ? parseInt(formData.get("display_order") as string) : 0,
  };

  const result = sponsorSchema.safeParse(rawData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("sponsors")
    .insert(result.data)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/sponsors");
  revalidatePath("/sponsors");
  return { success: true, sponsor: data };
}

export async function updateSponsor(id: string, formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    logo_url: formData.get("logo_url") || undefined,
    website_url: formData.get("website_url") || undefined,
    category: formData.get("category"),
    tier: formData.get("tier"),
    contract_start: formData.get("contract_start"),
    contract_end: formData.get("contract_end") || undefined,
    is_active: formData.get("is_active") === "true",
    display_order: formData.get("display_order") ? parseInt(formData.get("display_order") as string) : undefined,
  };

  // Remove undefined values
  const cleanData = Object.fromEntries(
    Object.entries(rawData).filter(([, value]) => value !== undefined)
  );

  const result = sponsorSchema.partial().safeParse(cleanData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("sponsors")
    .update(result.data)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/sponsors");
  revalidatePath("/sponsors");
  revalidatePath(`/admin/sponsors/${id}`);
  return { success: true, sponsor: data };
}

export async function deleteSponsor(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase.from("sponsors").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/sponsors");
  revalidatePath("/sponsors");
  return { success: true };
}