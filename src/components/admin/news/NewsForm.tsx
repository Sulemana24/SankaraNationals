"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Newspaper,
  User,
  CalendarDays,
  Star,
  FileText,
} from "lucide-react";
import type { NewsArticle, NewsCategory, NewsStatus } from "@/lib/types/news";

interface NewsFormProps {
  initialArticle?: NewsArticle;
  onSubmit: (article: NewsArticle) => void;
  submitLabel?: string;
}

type NewsFormValues = Omit<NewsArticle, "id">;

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const categories: NewsCategory[] = [
  "Club News",
  "Match Report",
  "Transfer",
  "Community",
  "Academy",
  "Interview",
];

const statuses: NewsStatus[] = ["Published", "Draft", "Scheduled", "Archived"];

const emptyForm: NewsFormValues = {
  title: "",
  excerpt: "",
  author: "",
  category: "Club News",
  status: "Draft",
  publishedAt: new Date().toISOString().slice(0, 10),
  coverUrl: "",
  views: 0,
  featured: false,
};

function getInitialValues(article?: NewsArticle): NewsFormValues {
  if (!article) return emptyForm;
  return { ...emptyForm, ...article };
}

function NumberField({
  label,
  value,
  onChange,
  placeholder = "0",
}: {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        type="number"
        min="0"
        step="1"
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(event) => {
          const raw = event.target.value;
          onChange(raw === "" ? undefined : Number(raw));
        }}
        className={inputClass}
      />
    </div>
  );
}

export default function NewsForm({
  initialArticle,
  onSubmit,
  submitLabel = "Save Article",
}: NewsFormProps) {
  const [form, setForm] = useState<NewsFormValues>(() =>
    getInitialValues(initialArticle),
  );
  const [error, setError] = useState("");

  function update<K extends keyof NewsFormValues>(
    field: K,
    value: NewsFormValues[K],
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Please enter an article title.");
      return;
    }

    if (!form.excerpt.trim()) {
      setError("Please enter a short excerpt.");
      return;
    }

    if (!form.author.trim()) {
      setError("Please enter an author.");
      return;
    }

    if (!form.publishedAt) {
      setError("Please select a publish date.");
      return;
    }

    if (
      form.views !== undefined &&
      (!Number.isInteger(form.views) || form.views < 0)
    ) {
      setError("Views must be a non-negative whole number.");
      return;
    }

    if (form.coverUrl && form.coverUrl.trim()) {
      try {
        new URL(form.coverUrl.trim());
      } catch {
        setError(
          "Cover URL must be a valid URL (including http:// or https://).",
        );
        return;
      }
    }

    const article: NewsArticle = {
      ...form,
      id: initialArticle?.id ?? "",
      title: form.title.trim(),
      excerpt: form.excerpt.trim(),
      author: form.author.trim(),
      coverUrl: form.coverUrl?.trim() || undefined,
    };

    onSubmit(article);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-5xl space-y-6 pb-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/news"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#02167f]"
          >
            <ArrowLeft size={16} />
            Back to News
          </Link>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {initialArticle ? "Edit Article" : "New Article"}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Write, categorize and publish a club news article.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Article */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-[#02167f]">
            <Newspaper size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Article</h2>
            <p className="text-sm text-slate-500">
              Headline, excerpt and cover image.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className={labelClass}>Title *</label>
            <input
              required
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              className={inputClass}
              placeholder="e.g. Sankara Nationals sign three academy graduates"
            />
          </div>

          <div>
            <label className={labelClass}>Excerpt *</label>
            <textarea
              required
              rows={3}
              value={form.excerpt}
              onChange={(event) => update("excerpt", event.target.value)}
              className={inputClass}
              placeholder="A short summary shown on the news listing..."
            />
          </div>

          <div>
            <label className={labelClass}>Cover Image URL</label>
            <input
              value={form.coverUrl ?? ""}
              onChange={(event) => update("coverUrl", event.target.value)}
              className={inputClass}
              placeholder="https://..."
            />
          </div>
        </div>
      </section>

      {/* Classification */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <FileText size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Classification</h2>
            <p className="text-sm text-slate-500">
              Category, status and author of the article.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Category *</label>
            <select
              value={form.category}
              onChange={(event) =>
                update("category", event.target.value as NewsCategory)
              }
              className={inputClass}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Status *</label>
            <select
              value={form.status}
              onChange={(event) =>
                update("status", event.target.value as NewsStatus)
              }
              className={inputClass}
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Author *</label>
            <div className="relative">
              <User
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                required
                value={form.author}
                onChange={(event) => update("author", event.target.value)}
                className={`${inputClass} pl-11`}
                placeholder="Author name"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Publish Date *</label>
            <div className="relative">
              <CalendarDays
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                required
                type="date"
                value={form.publishedAt}
                onChange={(event) => update("publishedAt", event.target.value)}
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          <NumberField
            label="Views"
            value={form.views}
            onChange={(value) => update("views", value)}
          />

          <div>
            <label className={labelClass}>Featured</label>
            <button
              type="button"
              onClick={() => update("featured", !form.featured)}
              className={`flex min-h-[48px] w-full items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                form.featured
                  ? "border-[#02167f] bg-[#02167f] text-white"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Star
                  size={16}
                  className={
                    form.featured ? "fill-[#ffd014] text-[#ffd014]" : ""
                  }
                />
                {form.featured ? "Featured article" : "Not featured"}
              </span>
              <span className="text-xs font-medium opacity-70">
                {form.featured ? "On" : "Off"}
              </span>
            </button>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Featured articles appear prominently on the public news page.
        </p>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <Link
          href="/admin/news"
          className="rounded-xl border border-slate-200 px-6 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Cancel
        </Link>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#03115f]"
        >
          <Save size={17} />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
