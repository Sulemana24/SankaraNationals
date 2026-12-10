"use client";

import { useEffect, useState } from "react";

import type { NewsArticle } from "@/lib/types/news";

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

function hydrate() {
  if (typeof window === "undefined" || ready) return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    articles = raw ? (JSON.parse(raw) as NewsArticle[]) : [];
  } catch {
    articles = [];
  }
  ready = true;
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

export function deleteNews(id: string) {
  const index = articles.findIndex((a) => a.id === id);
  if (index === -1) {
    return { success: false as const, message: "Article not found." };
  }
  articles = articles.filter((a) => a.id !== id);
  persist();
  notify();
  return { success: true as const, message: "Article deleted." };
}

export function addNews(article: NewsArticle) {
  const nextId = `NEWS-${Date.now()}`;
  articles = [{ ...article, id: nextId }, ...articles];
  persist();
  notify();
  return { success: true as const, message: "Article created." };
}

export function updateNews(id: string, updates: Partial<NewsArticle>) {
  const index = articles.findIndex((a) => a.id === id);
  if (index === -1) {
    return { success: false as const, message: "Article not found." };
  }
  articles = articles.map((a) => (a.id === id ? { ...a, ...updates, id } : a));
  persist();
  notify();
  return { success: true as const, message: "Article updated." };
}
