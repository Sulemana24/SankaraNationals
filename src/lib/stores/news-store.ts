"use client";

import { useEffect, useState } from "react";
import type { NewsArticle, NewsStatus } from "@/lib/types/news";
import { getStoresSupabaseClient, isDemoMode } from "./supabase-client";

const STORAGE_KEY = "sankara.news.v1";

let articles: NewsArticle[] = [];
let ready = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

function persist() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
}

async function hydrate() {
  if (typeof window === "undefined" || ready) return;

  ready = true;

  if (isDemoMode()) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      articles = raw ? (JSON.parse(raw) as NewsArticle[]) : [];
    } catch {
      articles = [];
    }
    notify();
    return;
  }

  const supabase = getStoresSupabaseClient();
  if (!supabase) {
    notify();
    return;
  }

  try {
    const { data, error } = await supabase
      .from("news_articles")
      .select("*")
      .order("published_at", { ascending: false });

    if (!error && data) {
      articles = data.map((a: any) => ({
        id: a.id,
        title: a.title,
        excerpt: a.excerpt ?? "",
        author: a.author_id,
        category: a.category?.name ?? "Club News",
        status: a.status,
        publishedAt: a.published_at ?? "",
        coverUrl: a.featured_image_url ?? "",
        views: a.view_count ?? 0,
        featured: a.is_featured ?? false,
      }));
    }
  } catch (error) {
    console.error("Failed to load news from Supabase:", error);
  }

  notify();
}

export function useNewsStoreReady() {
  const [isReady, setIsReady] = useState(ready);
  useEffect(() => {
    hydrate();
    const update = () => setIsReady(ready);
    listeners.add(update);
    update();
    return () => {
      listeners.delete(update);
    };
  }, []);
  return isReady;
}

export function useNews() {
  const [value, setValue] = useState<NewsArticle[]>(articles);
  useEffect(() => {
    hydrate();
    const update = () => setValue([...articles]);
    listeners.add(update);
    update();
    return () => {
      listeners.delete(update);
    };
  }, []);
  return value;
}

// Synchronous API for UI - fires Supabase sync in background
export function deleteNews(id: string) {
  const index = articles.findIndex((a) => a.id === id);
  if (index === -1) {
    return { success: false, message: "Article not found" };
  }

  articles.splice(index, 1);
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase.from("news_articles").delete().eq("id", id).then(({ error }: { error: any }) => {
        if (error) {
          console.error("Failed to sync news delete to Supabase:", error);
        }
      });
    }
  }

  return { success: true, message: "Article deleted successfully" };
}

export function addNews(article: NewsArticle) {
  const newArticle = { ...article, id: article.id ?? `news-${Date.now()}` };

  articles.unshift(newArticle);
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("news_articles")
        .insert({
          title: article.title,
          slug: article.id,
          excerpt: article.excerpt ?? null,
          content: article.excerpt ?? "",
          featured_image_url: article.coverUrl ?? null,
          status: article.status,
          published_at: article.publishedAt ?? null,
          is_featured: article.featured ?? false,
        })
        .select()
        .single()
        .then(({ data, error }: { data: any; error: any }) => {
          if (!error && data) {
            const syncedArticle = { ...newArticle, id: data.id };
            articles = articles.map((a) => (a.id === article.id ? syncedArticle : a));
            persist();
            notify();
          }
        });
    }
  }

  return { success: true, message: "Article created successfully", article: newArticle };
}

export function updateNews(updatedArticle: NewsArticle) {
  const index = articles.findIndex((a) => a.id === updatedArticle.id);
  if (index === -1) {
    return { success: false, message: "Article not found" };
  }

  articles[index] = updatedArticle;
  persist();
  notify();

  // Background Supabase sync
  if (!isDemoMode()) {
    const supabase = getStoresSupabaseClient();
    if (supabase) {
      supabase
        .from("news_articles")
        .update({
          title: updatedArticle.title,
          excerpt: updatedArticle.excerpt ?? null,
          content: updatedArticle.excerpt ?? "",
          featured_image_url: updatedArticle.coverUrl ?? null,
          status: updatedArticle.status,
          published_at: updatedArticle.publishedAt ?? null,
          is_featured: updatedArticle.featured ?? false,
        })
        .eq("id", updatedArticle.id)
        .then(({ error }: { error: any }) => {
          if (error) {
            console.error("Failed to sync news update to Supabase:", error);
          }
        });
    }
  }

  return { success: true, message: "Article updated successfully" };
}