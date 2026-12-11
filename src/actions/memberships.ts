"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const membershipSchema = z.object({
  user_id: z.string().uuid(),
  category_id: z.string().uuid(),
  status: z.enum(["pending", "active", "expired", "cancelled", "rejected"]).default("pending"),
  application_date: z.string().min(1, "Application date is required"),
  approved_date: z.string().optional(),
  approved_by: z.string().uuid().optional(),
  rejection_reason: z.string().optional(),
  expiry_date: z.string().optional(),
  payment_reference: z.string().optional(),
});

const membershipCategorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional(),
  price: z.number().min(0).default(0),
  currency: z.string().default("GBP"),
  billing_cycle: z.enum(["monthly", "yearly", "one_time"]).default("yearly"),
  benefits: z.array(z.string()).default([]),
  max_members: z.number().int().positive().optional(),
  is_active: z.boolean().default(true),
});

export async function updateMembership(id: string, formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    user_id: formData.get("user_id"),
    category_id: formData.get("category_id"),
    status: formData.get("status"),
    application_date: formData.get("application_date"),
    approved_date: formData.get("approved_date") || undefined,
    approved_by: formData.get("approved_by") || undefined,
    rejection_reason: formData.get("rejection_reason") || undefined,
    expiry_date: formData.get("expiry_date") || undefined,
    payment_reference: formData.get("payment_reference") || undefined,
  };

  // Remove undefined values
  const cleanData = Object.fromEntries(
    Object.entries(rawData).filter(([, value]) => value !== undefined)
  );

  const result = membershipSchema.partial().safeParse(cleanData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("memberships")
    .update(result.data)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/memberships");
  return { success: true, membership: data };
}

export async function createMembershipCategory(formData: FormData) {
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
    price: formData.get("price") ? parseFloat(formData.get("price") as string) : 0,
    currency: formData.get("currency") || "GBP",
    billing_cycle: formData.get("billing_cycle") || "yearly",
    benefits: formData.get("benefits") ? JSON.parse(formData.get("benefits") as string) : [],
    max_members: formData.get("max_members") ? parseInt(formData.get("max_members") as string) : undefined,
    is_active: formData.get("is_active") === "true",
  };

  const result = membershipCategorySchema.safeParse(rawData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("membership_categories")
    .insert(result.data)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/memberships");
  revalidatePath("/membership");
  return { success: true, category: data };
}

export async function updateMembershipCategory(id: string, formData: FormData) {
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
    price: formData.get("price") ? parseFloat(formData.get("price") as string) : undefined,
    currency: formData.get("currency"),
    billing_cycle: formData.get("billing_cycle"),
    benefits: formData.get("benefits") ? JSON.parse(formData.get("benefits") as string) : undefined,
    max_members: formData.get("max_members") ? parseInt(formData.get("max_members") as string) : undefined,
    is_active: formData.get("is_active") === "true",
  };

  // Remove undefined values
  const cleanData = Object.fromEntries(
    Object.entries(rawData).filter(([, value]) => value !== undefined)
  );

  const result = membershipCategorySchema.partial().safeParse(cleanData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("membership_categories")
    .update(result.data)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/memberships");
  revalidatePath("/membership");
  return { success: true, category: data };
}

export async function deleteMembershipCategory(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase.from("membership_categories").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/memberships");
  revalidatePath("/membership");
  return { success: true };
}