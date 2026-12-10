"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Newspaper,
  Eye,
  Pencil,
  Trash2,
  Download,
  CalendarDays,
  User,
  CheckCircle2,
  Clock,
  Archive,
  Star,
  X,
} from "lucide-react";

import {
  useNews,
  useNewsStoreReady,
  deleteNews,
} from "@/lib/stores/news-store";

import type { NewsArticle, NewsCategory, NewsStatus } from "@/lib/types/news";

const categories: NewsCategory[] = [
  "Club News",
  "Match Report",
  "Transfer",
  "Community",
  "Academy",
  "Interview",
];

const statusStyles: Record<NewsStatus, string> = {
  Published: "bg-green-50 text-green-700",
  Draft: "bg-gray-100 text-gray-600",
  Scheduled: "bg-amber-50 text-amber-700",
  Archived: "bg-red-50 text-red-700",
};

function formatDate(date: string) {
  if (!date) return "Not scheduled";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function exportNews(items: NewsArticle[]) {
  const headers = [
    "Article ID",
    "Title",
    "Category",
    "Status",
    "Author",
    "Published At",
    "Views",
    "Featured",
    "Excerpt",
  ];

  const rows = items.map((a) => [
    a.id,
    a.title,
    a.category,
    a.status,
    a.author,
    a.publishedAt,
    a.views ?? 0,
    a.featured ? "Yes" : "No",
    a.excerpt,
  ]);

  const escapeCsv = (value: string | number) =>
    `"${String(value).replace(/"/g, '""')}"`;

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "sankara-news.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function NewsPage() {
  const articles = useNews();
  const ready = useNewsStoreReady();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deleteTarget, setDeleteTarget] = useState<NewsArticle | null>(null);
  const [error, setError] = useState("");

  const stats = useMemo(() => {
    const published = articles.filter((a) => a.status === "Published").length;
    const drafts = articles.filter((a) => a.status === "Draft").length;
    const scheduled = articles.filter((a) => a.status === "Scheduled").length;
    const totalViews = articles.reduce((sum, a) => sum + (a.views ?? 0), 0);
    return { total: articles.length, published, drafts, scheduled, totalViews };
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query) ||
        article.author.toLowerCase().includes(query) ||
        article.category.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "All" || article.category === categoryFilter;
      const matchesStatus =
        statusFilter === "All" || article.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [articles, search, categoryFilter, statusFilter]);

  function handleDelete() {
    if (!deleteTarget) return;
    const result = deleteNews(deleteTarget.id);
    if (!result.success) {
      setError(result.message);
      setDeleteTarget(null);
      return;
    }
    setDeleteTarget(null);
    setError("");
  }

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f]/20 border-t-[#02167f]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">News & Articles</h1>
          <p className="mt-1 text-sm text-gray-500">
            Publish, schedule and manage club news articles.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => exportNews(filteredArticles)}
            disabled={filteredArticles.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} />
            Export CSV
          </button>

          <Link
            href="/admin/news/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#02167f]/90"
          >
            <Plus size={18} />
            New Article
          </Link>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Total Articles</p>
            <div className="rounded-xl bg-[#02167f]/5 p-3 text-[#02167f]">
              <Newspaper size={20} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">{stats.total}</p>
          <p className="mt-1 text-xs text-gray-500">All news records</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Published</p>
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {stats.published}
          </p>
          <p className="mt-1 text-xs text-gray-500">Live on the site</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Drafts</p>
            <div className="rounded-xl bg-gray-100 p-3 text-gray-600">
              <Archive size={20} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {stats.drafts}
          </p>
          <p className="mt-1 text-xs text-gray-500">Not yet published</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Scheduled</p>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Clock size={20} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {stats.scheduled}
          </p>
          <p className="mt-1 text-xs text-gray-500">Queued for publishing</p>
        </div>
      </section>

      {/* Views Summary */}
      <section className="rounded-2xl bg-[#02167f] p-6 text-white sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-white/70">
              Total Article Views
            </p>
            <p className="mt-2 text-3xl font-bold">
              {stats.totalViews.toLocaleString("en-GH")}
            </p>
            <p className="mt-2 text-xs text-white/60">
              Demo summary across all published articles.
            </p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <Eye size={27} />
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_220px_180px]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles, authors or categories..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#02167f]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#02167f]"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#02167f]"
          >
            <option value="All">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Archived">Archived</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
          <p>
            Showing{" "}
            <strong className="text-gray-900">{filteredArticles.length}</strong>{" "}
            of <strong className="text-gray-900">{articles.length}</strong>{" "}
            articles
          </p>

          {(search || categoryFilter !== "All" || statusFilter !== "All") && (
            <button
              onClick={() => {
                setSearch("");
                setCategoryFilter("All");
                setStatusFilter("All");
              }}
              className="font-semibold text-[#02167f] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Article Cards */}
      {filteredArticles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <Newspaper size={42} className="mx-auto text-gray-300" />
          <h3 className="mt-4 text-lg font-bold text-gray-900">
            No articles found
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Try adjusting your search or write a new article.
          </p>
          <Link
            href="/admin/news/new"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white"
          >
            <Plus size={17} />
            New Article
          </Link>
        </div>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredArticles.map((article) => (
            <article
              key={article.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:border-[#02167f]/30 hover:shadow-md"
            >
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                    {article.coverUrl ? (
                      <img
                        src={article.coverUrl}
                        alt={article.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Newspaper size={26} className="text-[#02167f]" />
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {article.featured && (
                      <span className="rounded-full bg-[#ffd014]/20 p-1.5 text-[#b58b00]">
                        <Star size={14} className="fill-[#b58b00]" />
                      </span>
                    )}
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[article.status]}`}
                    >
                      {article.status}
                    </span>
                  </div>
                </div>

                <h3 className="mt-5 truncate text-lg font-bold text-gray-900">
                  {article.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                  {article.excerpt}
                </p>

                <div className="mt-5 space-y-3 border-t border-gray-100 pt-5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-gray-500">
                      <User size={14} />
                      Author
                    </span>
                    <span className="truncate font-medium text-gray-800">
                      {article.author}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-gray-500">
                      <CalendarDays size={14} />
                      {article.status === "Scheduled"
                        ? "Scheduled"
                        : "Published"}
                    </span>
                    <span className="font-medium text-gray-800">
                      {formatDate(article.publishedAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-gray-500">
                      <Eye size={14} />
                      Views
                    </span>
                    <span className="font-medium text-gray-800">
                      {(article.views ?? 0).toLocaleString("en-GH")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/70 px-5 py-3">
                <Link
                  href={`/admin/news/${article.id}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-[#02167f]"
                >
                  <Eye size={16} />
                  View
                </Link>

                <div className="flex items-center gap-3">
                  <Link
                    href={`/admin/news/${article.id}/edit`}
                    aria-label={`Edit ${article.title}`}
                    className="rounded-lg p-2 text-gray-500 transition hover:bg-[#02167f]/5 hover:text-[#02167f]"
                  >
                    <Pencil size={16} />
                  </Link>

                  <button
                    onClick={() => setDeleteTarget(article)}
                    aria-label={`Delete ${article.title}`}
                    className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>
            <h3 className="mt-5 text-lg font-bold text-gray-900">
              Delete Article?
            </h3>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <strong className="text-gray-900">{deleteTarget.title}</strong>?
              This action cannot be undone.
            </p>
            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Delete Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
