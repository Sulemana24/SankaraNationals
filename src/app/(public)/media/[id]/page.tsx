import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  Clock,
  Download,
  Play,
  Share2,
} from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { SectionHeading } from "@/components/public/SectionHeading";
import { formatDate } from "@/lib/utils";

// --- Data (replace with your real data source / CMS / API) ---
const galleries = [
  {
    id: 1,
    title: "Matchday: SNK 4-0 LCY",
    description:
      "Highlights from our dominant Premier League victory over London City FC at Sankara Stadium.",
    coverImage: null as string | null,
    type: "photos" as const,
    count: 45,
    date: "2024-09-21",
    match: "SNK 4-0 LCY",
    items: [] as string[],
  },
  {
    id: 4,
    title: "Match Highlights: SNK 4-0 LCY",
    description:
      "Full match highlights with commentary from our 4-0 victory over London City FC.",
    coverImage: null as string | null,
    type: "video" as const,
    duration: "8:42",
    date: "2024-09-21",
    match: "SNK 4-0 LCY",
    videoUrl: "",
    items: [] as string[],
  },
  // ...rest of your galleries
];

async function getGallery(id: string) {
  return galleries.find((g) => String(g.id) === id) ?? null;
}

// Child component that reads params — wrapped in Suspense by the page
async function GalleryDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const gallery = await getGallery(id);

  if (!gallery) notFound();

  const isVideo = gallery.type === "video";

  return (
    <>
      <PageHero
        eyebrow={isVideo ? "Video" : "Photo Gallery"}
        title={gallery.title}
        description={gallery.description}
        breadcrumbs={[
          { label: "Media", href: "/media" },
          { label: gallery.title },
        ]}
      />

      {/* Meta bar */}
      <section className="border-b border-[#02167f]/10 bg-white">
        <div className="container-custom flex flex-wrap items-center gap-x-6 gap-y-3 py-5 text-xs font-bold uppercase tracking-wider text-gray-500">
          <span className="inline-flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#b58b00]" />
            {formatDate(gallery.date)}
          </span>
          {isVideo ? (
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#b58b00]" />
              {gallery.duration}
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <Camera className="h-4 w-4 text-[#b58b00]" />
              {gallery.count} Photos
            </span>
          )}
          {gallery.match && (
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ffd014]" />
              {gallery.match}
            </span>
          )}

          <div className="ml-auto flex items-center gap-3">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-md border border-[#02167f]/15 px-4 py-2 text-[#02167f] transition-colors hover:bg-gray-50"
            >
              <Share2 className="h-3.5 w-3.5" /> Share
            </button>
            {!isVideo && (
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-md bg-[#ffd014] px-4 py-2 text-[#02167f] transition-colors hover:bg-[#e9bd00]"
              >
                <Download className="h-3.5 w-3.5" /> Download All
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Viewer / grid */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container-custom">
          {isVideo ? (
            <div className="mx-auto max-w-4xl">
              <div className="relative aspect-video overflow-hidden rounded-xl border border-[#02167f]/10 bg-primary">
                {gallery.videoUrl ? (
                  <iframe
                    src={gallery.videoUrl}
                    title={gallery.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ffd014]">
                      <Play className="h-7 w-7 fill-[#02167f] text-[#02167f]" />
                    </div>
                    <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/60">
                      Video coming soon
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-8 rounded-xl border border-[#02167f]/10 bg-white p-8">
                <SectionHeading
                  eyebrow="About This Video"
                  title={gallery.title}
                />
                <p className="mt-4 text-sm leading-8 text-gray-600">
                  {gallery.description}
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-5xl">
              {gallery.items.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {gallery.items.map((src, i) => (
                    <a
                      key={src}
                      href={src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative aspect-square overflow-hidden rounded-xl border border-[#02167f]/10 bg-primary"
                    >
                      <Image
                        src={src}
                        alt={`${gallery.title} photo ${i + 1}`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </a>
                  ))}
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-[#02167f]/10 bg-primary"
                    >
                      <Camera className="h-12 w-12 text-white/30" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Back + CTA */}
      <section className="bg-white py-16 md:py-24">
        <div className="container-custom">
          <div className="rounded-xl bg-gray-50 p-8 md:flex md:items-center md:justify-between md:p-12">
            <div className="max-w-xl">
              <Link
                href="/media"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#02167f] hover:text-[#b58b00]"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Media Centre
              </Link>
              <div className="mt-4">
                <SectionHeading
                  eyebrow="Explore More"
                  title="More From The Club"
                  description="Browse more galleries, match highlights and behind-the-scenes content from Sankara Nationals."
                />
              </div>
            </div>
            <Link
              href="/media"
              className="mt-7 inline-flex shrink-0 items-center gap-2 rounded-md bg-[#ffd014] px-6 py-4 text-xs font-black uppercase tracking-wider text-[#02167f] transition-colors hover:bg-[#e9bd00] md:mt-0"
            >
              All Media <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

// Simple skeleton shown while the params-dependent content streams in
function GalleryDetailSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-[40vh] w-full bg-[#02167f]/10" />
      <div className="container-custom space-y-4 py-16">
        <div className="h-4 w-32 rounded bg-[#02167f]/10" />
        <div className="h-8 w-2/3 rounded bg-[#02167f]/10" />
        <div className="grid gap-4 pt-8 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-xl bg-[#02167f]/10" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function MediaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<GalleryDetailSkeleton />}>
      <GalleryDetail params={params} />
    </Suspense>
  );
}
