"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import NewsForm from "@/components/admin/news/NewsForm";
import {
  useNews,
  useNewsStoreReady,
  updateNews,
} from "@/lib/stores/news-store";
import type { NewsArticle } from "@/lib/types/news";

interface EditNewsPageProps {
  params: Promise<{ id: string }>;
}

export default function EditNewsPage({ params }: EditNewsPageProps) {
  const { id } = use(params);
  const articles = useNews();
  const ready = useNewsStoreReady();

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f]/20 border-t-[#02167f]" />
      </div>
    );
  }

  const article = articles.find((a) => a.id === id);

  if (!article) {
    return (
      <div className="mx-auto max-w-5xl rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <h2 className="text-lg font-bold text-slate-900">Article not found</h2>
        <p className="mt-2 text-sm text-slate-500">
          The article you are looking for no longer exists.
        </p>
        <Link
          href="/admin/news"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#02167f] hover:underline"
        >
          <ArrowLeft size={16} /> Back to News
        </Link>
      </div>
    );
  }

  function handleSubmit(next: NewsArticle) {
    updateNews(article!.id, next);
    window.location.href = "/admin/news";
  }

  return (
    <NewsForm
      initialArticle={article}
      onSubmit={handleSubmit}
      submitLabel="Update Article"
    />
  );
}
