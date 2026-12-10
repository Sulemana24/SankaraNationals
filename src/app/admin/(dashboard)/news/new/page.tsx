"use client";

import { useRouter } from "next/navigation";
import NewsForm from "@/components/admin/news/NewsForm";
import { addNews } from "@/lib/stores/news-store";
import type { NewsArticle } from "@/lib/types/news";

export default function NewNewsPage() {
  const router = useRouter();

  function handleSubmit(article: NewsArticle) {
    const result = addNews(article);
    if (result.success) router.push("/admin/news");
  }

  return <NewsForm onSubmit={handleSubmit} submitLabel="Create Article" />;
}
