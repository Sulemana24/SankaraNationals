import { createClient } from "@/lib/supabase/server";
import type { NewsArticle, NewsCategory } from "@/lib/supabase/types";

export async function getNewsCategories(): Promise<NewsCategory[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("news_categories")
    .select("*")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching news categories:", error);
    return [];
  }

  return data || [];
}

export async function getNewsArticles(
  options: {
    status?: "draft" | "published" | "scheduled";
    categoryId?: string;
    isFeatured?: boolean;
    limit?: number;
    offset?: number;
  } = {},
): Promise<NewsArticle[]> {
  const supabase = await createClient();

  let query = supabase
    .from("news_articles")
    .select(
      `
      *,
      category:news_categories(*),
      author:profiles(*)
    `,
    )
    .order("published_at", { ascending: false });

  if (options.status) {
    query = query.eq("status", options.status);
  }
  if (options.categoryId) {
    query = query.eq("category_id", options.categoryId);
  }
  if (options.isFeatured !== undefined) {
    query = query.eq("is_featured", options.isFeatured);
  }
  if (options.limit) {
    query = query.limit(options.limit);
  }
  if (options.offset) {
    query = query.range(
      options.offset,
      options.offset + (options.limit || 10) - 1,
    );
  }

  const { data, error } = await query;

  /*  if (error) {
    console.error("Error fetching news articles:", error);
    return [];
  } */

  return data || [];
}

export async function getPublishedNews(
  options: {
    categoryId?: string;
    isFeatured?: boolean;
    limit?: number;
  } = {},
): Promise<NewsArticle[]> {
  return getNewsArticles({ status: "published", ...options });
}

export async function getFeaturedNews(limit = 3): Promise<NewsArticle[]> {
  return getPublishedNews({ isFeatured: true, limit });
}

export async function getLatestNews(limit = 10): Promise<NewsArticle[]> {
  return getPublishedNews({ limit });
}

export async function getNewsBySlug(slug: string): Promise<NewsArticle | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("news_articles")
    .select(
      `
      *,
      category:news_categories(*),
      author:profiles(*)
    `,
    )
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (error) {
    if (error.code !== "PGRST116") {
      console.error("Error fetching news article:", error);
    }
    return null;
  }

  // Increment view count
  await supabase
    .from("news_articles")
    .update({ view_count: data.view_count + 1 })
    .eq("id", data.id);

  return data;
}

export async function getNewsById(id: string): Promise<NewsArticle | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("news_articles")
    .select(
      `
      *,
      category:news_categories(*),
      author:profiles(*)
    `,
    )
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching news article:", error);
    return null;
  }

  return data;
}
