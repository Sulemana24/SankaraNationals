"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const articleSchema = z.object({
  category_id: z.string().uuid(),
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  excerpt: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  featured_image_url: z.string().url().optional().or(z.literal("")),
  status: z.enum(["draft", "published", "scheduled"]).default("draft"),
  published_at: z.string().optional(),
  scheduled_at: z.string().optional(),
  meta_title: z.string().optional(),
  meta_description: z.string().optional(),
  is_featured: z.boolean().default(false),
});

export async function createArticle(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    category_id: formData.get("category_id"),
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt") || undefined,
    content: formData.get("content"),
    featured_image_url: formData.get("featured_image_url") || undefined,
    status: formData.get("status") || "draft",
    published_at: formData.get("published_at") || undefined,
    scheduled_at: formData.get("scheduled_at") || undefined,
    meta_title: formData.get("meta_title") || undefined,
    meta_description: formData.get("meta_description") || undefined,
    is_featured: formData.get("is_featured") === "true",
  };

  const result = articleSchema.safeParse(rawData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const articleData = { ...result.data, author_id: user.id };

  const { data, error } = await supabase
    .from("news_articles")
    .insert(articleData)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/news");
  revalidatePath("/news");
  return { success: true, article: data };
}

export async function updateArticle(id: string, formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const rawData = {
    category_id: formData.get("category_id"),
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt") || undefined,
    content: formData.get("content"),
    featured_image_url: formData.get("featured_image_url") || undefined,
    status: formData.get("status"),
    published_at: formData.get("published_at") || undefined,
    scheduled_at: formData.get("scheduled_at") || undefined,
    meta_title: formData.get("meta_title") || undefined,
    meta_description: formData.get("meta_description") || undefined,
    is_featured: formData.get("is_featured") === "true",
  };

  // Remove undefined values
  const cleanData = Object.fromEntries(
    Object.entries(rawData).filter(([, value]) => value !== undefined)
  );

  const result = articleSchema.partial().safeParse(cleanData);

  if (!result.success) {
    return { error: "Invalid data", issues: result.error.flatten().fieldErrors };
  }

  const { data, error } = await supabase
    .from("news_articles")
    .update(result.data)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/news");
  revalidatePath("/news");
  revalidatePath(`/admin/news/${id}`);
  return { success: true, article: data };
}

export async function deleteArticle(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase.from("news_articles").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/news");
  revalidatePath("/news");
  return { success: true };
}