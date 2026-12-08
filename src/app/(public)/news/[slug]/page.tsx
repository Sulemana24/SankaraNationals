import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar } from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { latestNews } from "@/components/home/data";
import { formatDate } from "@/lib/utils";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return latestNews.map((article) => ({
    slug: article.slug,
  }));
}

export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = latestNews.find((item) => item.slug === slug);

  if (!article) notFound();

  return (
    <>
      <PageHero
        eyebrow={article.category.name}
        title={article.title}
        description="The latest update from Sankara Nationals."
        breadcrumbs={[{ label: "News", href: "/news" }, { label: "Article" }]}
      />

      <article className="bg-white py-16 md:py-24">
        <div className="container-custom max-w-4xl">
          <div className="mb-8 flex flex-wrap items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#02167f]" />
              {formatDate(article.publishedAt)}
            </span>
            <span className="rounded bg-[#ffd014]/30 px-3 py-1 font-bold uppercase tracking-wider text-[#02167f]">
              {article.category.name}
            </span>
          </div>

          {article.featuredImageUrl && (
            <div className="mb-10 overflow-hidden rounded-xl">
              <img
                src={article.featuredImageUrl}
                alt={article.title}
                className="max-h-[560px] w-full object-cover"
              />
            </div>
          )}

          <h2 className="text-2xl font-black uppercase leading-tight text-[#02167f] md:text-4xl">
            {article.title}
          </h2>

          <div className="mt-8 border-t border-gray-100 pt-8">
            <p className="text-sm leading-8 text-gray-600">
              Add the full article content to your news data or connect this
              page to your news management system. This listing currently
              provides the article title, category, publication date and
              featured image.
            </p>
          </div>

          <Link
            href="/news"
            className="mt-10 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#02167f] hover:text-[#b58b00]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back To News
          </Link>
        </div>
      </article>
    </>
  );
}
