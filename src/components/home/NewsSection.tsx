"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, Newspaper } from "lucide-react";
import { PrimaryLink } from "./PrimaryLink";
import { formatDate } from "@/lib/utils";

interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featuredImageUrl: string | null;
  status: string;
  publishedAt: string;
  category: { name: string; slug: string; color: string };
  isFeatured: boolean;
}

interface NewsSectionProps {
  featuredNews: NewsArticle[];
  latestNews: NewsArticle[];
}

export function NewsSection({ featuredNews, latestNews }: NewsSectionProps) {
  return (
    <section className="bg-white py-16 md:py-20">
      <div className="container-custom">
        {/* Section heading */}
        <div className="mb-10 flex items-end justify-between gap-4 md:mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#02167f]">
              Newsroom
            </span>

            <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-[#02167f] md:text-4xl">
              Latest News
            </h2>
          </div>

          <Link
            href="/news"
            className="group inline-flex h-9 items-center justify-center gap-2 rounded-md border border-primary/20 px-4 text-[11px] font-black uppercase tracking-[0.1em] text-primary transition-colors duration-200 hover:border-primary hover:bg-primary hover:text-white"
          >
            All News
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* News cards */}
        <div className="grid gap-6 md:grid-cols-3">
          {latestNews.map((article, i) => (
            <motion.article
              key={article.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
            >
              <Link href={`/news/${article.slug}`} className="group block">
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[#02167f]/5">
                  {article.featuredImageUrl ? (
                    <img
                      src={article.featuredImageUrl}
                      alt={article.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#02167f]">
                      <Newspaper className="h-16 w-16 text-[#ffd014]/50" />
                    </div>
                  )}

                  {/* Image overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#02167f]/40 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

                  {article.isFeatured && (
                    <span className="absolute left-4 top-4 rounded-sm bg-[#ffd014] px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#02167f]">
                      Featured
                    </span>
                  )}
                </div>

                {/* Article details */}
                <div className="pt-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#02167f]">
                      {article.category.name}
                    </span>

                    <span className="flex shrink-0 items-center gap-1.5 text-xs text-gray-400">
                      <Calendar className="h-3.5 w-3.5" />
                      <time>{formatDate(article.publishedAt)}</time>
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold leading-snug text-[#02167f] transition-colors duration-200 group-hover:text-[#b58b00] md:text-xl">
                    {article.title}
                  </h3>

                  <div className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#02167f]">
                    Read Story
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}