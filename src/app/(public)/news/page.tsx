import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { getLatestNews } from "@/lib/data/news-server";
import { formatDate } from "@/lib/utils";

async function NewsList() {
  const articles = await getLatestNews(20);

  function transformNews(articles: any[]) {
    return articles.map((a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt,
      content: a.content,
      featuredImageUrl: a.featured_image_url,
      status: a.status,
      publishedAt: a.published_at || "",
      category: { name: a.category?.name || "", slug: a.category?.slug || "", color: a.category?.color || "" },
      isFeatured: a.is_featured,
    }));
  }

  const transformedArticles = transformNews(articles);

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-custom">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#02167f]">
            Club Updates
          </p>
          <h2 className="mt-2 text-3xl font-black uppercase text-[#02167f]">
            From The Newsroom
          </h2>
        </div>

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {transformedArticles.map((article) => (
            <Link
              key={article.id}
              href={`/news/${article.slug}`}
              className="group"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[#02167f]">
                {article.featuredImageUrl ? (
                  <img
                    src={article.featuredImageUrl}
                    alt={article.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#ffd014]">
                    <span className="text-5xl font-black">SN</span>
                  </div>
                )}

                {article.isFeatured && (
                  <span className="absolute left-4 top-4 bg-[#ffd014] px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#02167f]">
                    Featured
                  </span>
                )}
              </div>

              <div className="pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#b58b00]">
                    {article.category.name}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-gray-400">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(article.publishedAt)}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-bold leading-snug text-[#02167f] transition-colors group-hover:text-[#b58b00]">
                  {article.title}
                </h3>

                <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#02167f]">
                  Read Story
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}

          {transformedArticles.length === 0 && (
            <p className="rounded-lg bg-gray-50 p-8 text-center text-sm text-gray-500">
              No news articles have been published yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function NewsPage() {
  return (
    <>
      <PageHero
        eyebrow="The Newsroom"
        title="Latest News"
        description="Stay connected with the latest club announcements, match updates, player stories and news from Sankara Nationals."
        breadcrumbs={[{ label: "Latest" }, { label: "News" }]}
      />
      <Suspense fallback={<div className="h-96" />}>
        <NewsList />
      </Suspense>
    </>
  );
}