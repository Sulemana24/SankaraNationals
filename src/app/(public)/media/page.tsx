"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Image as ImageIcon,
  Video,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { SectionHeading } from "@/components/public/SectionHeading";
import { cn, formatDate } from "@/lib/utils";

const galleries = [
  {
    id: 1,
    title: "Matchday: SNK 4-0 LCY",
    description:
      "Highlights from our dominant Premier League victory over London City FC at Sankara Stadium.",
    coverImage: null,
    type: "photos",
    count: 45,
    date: "2024-09-21",
    match: "SNK 4-0 LCY",
  },
  {
    id: 2,
    title: "Training Session: January 2025",
    description:
      "Behind the scenes at the training ground as the squad prepares for the Royal Kensington clash.",
    coverImage: null,
    type: "photos",
    count: 32,
    date: "2025-01-15",
  },
  {
    id: 3,
    title: "Academy Graduation Ceremony",
    description:
      "Three academy graduates sign their first professional contracts with the club.",
    coverImage: null,
    type: "photos",
    count: 28,
    date: "2025-01-08",
  },
  {
    id: 4,
    title: "Match Highlights: SNK 4-0 LCY",
    description:
      "Full match highlights with commentary from our 4-0 victory over London City FC.",
    coverImage: null,
    type: "video",
    duration: "8:42",
    date: "2024-09-21",
    match: "SNK 4-0 LCY",
  },
  {
    id: 5,
    title: "Player Interview: Martin Ødegaard",
    description:
      "Captain Martin Ødegaard discusses the season so far and upcoming challenges.",
    coverImage: null,
    type: "video",
    duration: "12:15",
    date: "2025-01-10",
  },
  {
    id: 6,
    title: "New Signing Unveiling: Midfield Maestro",
    description:
      "Official unveiling press conference for our new marquee signing.",
    coverImage: null,
    type: "video",
    duration: "15:30",
    date: "2025-01-12",
  },
];

const mediaTypes = [
  { value: "all", label: "All Media" },
  { value: "photos", label: "Photos" },
  { value: "video", label: "Videos" },
];

export default function MediaPage() {
  const [selectedType, setSelectedType] = useState("all");

  const filteredGalleries =
    selectedType === "all"
      ? galleries
      : galleries.filter((g) => g.type === selectedType);

  return (
    <>
      <PageHero
        eyebrow="Photos & Video"
        title="Media Centre"
        description="Photos, videos and galleries from Sankara Nationals. Relive the moments that define our club."
        breadcrumbs={[{ label: "Media" }]}
      />

      {/* Filter */}
      <section className="bg-white py-12 md:py-16">
        <div className="container-custom">
          <div className="flex flex-wrap gap-3">
            {mediaTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => setSelectedType(type.value)}
                className={cn(
                  "inline-flex items-center rounded-md px-5 py-3 text-xs font-black uppercase tracking-wider transition-colors",
                  selectedType === type.value
                    ? "bg-[#02167f] text-white"
                    : "border border-[#02167f]/15 text-[#02167f] hover:bg-gray-50",
                )}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Media Grid */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container-custom">
          <SectionHeading
            eyebrow="Latest Media"
            title="Galleries & Highlights"
            description="Browse the latest photos and videos from matchdays, training sessions, interviews and club events."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredGalleries.map((gallery) => {
              const isVideo = gallery.type === "video";
              return (
                <article
                  key={gallery.id}
                  className="group overflow-hidden rounded-xl border border-[#02167f]/10 bg-white"
                >
                  {/* Cover */}
                  <div className="relative aspect-video overflow-hidden bg-primary">
                    {gallery.coverImage ? (
                      <img
                        src={gallery.coverImage}
                        alt={gallery.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        {isVideo ? (
                          <Video className="h-14 w-14 text-white/40" />
                        ) : (
                          <ImageIcon className="h-14 w-14 text-white/40" />
                        )}
                      </div>
                    )}

                    {/* Type badge */}
                    <div className="absolute left-3 top-3">
                      <span
                        className={cn(
                          "inline-block rounded px-2 py-1 text-[10px] font-black uppercase tracking-widest",
                          isVideo
                            ? "bg-[#ffd014] text-[#02167f]"
                            : "bg-[#02167f] text-white",
                        )}
                      >
                        {isVideo ? "Video" : "Photos"}
                      </span>
                    </div>

                    {/* Duration */}
                    {isVideo && gallery.duration && (
                      <div className="absolute bottom-3 right-3 rounded bg-black/70 px-2 py-1 text-xs font-bold text-white">
                        {gallery.duration}
                      </div>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-3">
                      {gallery.match && (
                        <span className="text-xs font-bold uppercase tracking-wider text-[#b58b00]">
                          {gallery.match}
                        </span>
                      )}
                      <time className="ml-auto text-xs text-gray-400">
                        {formatDate(gallery.date)}
                      </time>
                    </div>

                    <h3 className="mt-3 text-lg font-bold text-[#02167f]">
                      {gallery.title}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-gray-600">
                      {gallery.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                        {isVideo ? gallery.duration : `${gallery.count} Photos`}
                      </span>
                      <Link
                        href={`/media/${gallery.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-[#02167f] hover:text-[#b58b00]"
                      >
                        View Gallery <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white py-16 md:py-24">
        <div className="container-custom">
          <div className="rounded-xl bg-gray-50 p-8 md:flex md:items-center md:justify-between md:p-12">
            <div className="max-w-xl">
              <SectionHeading
                eyebrow="Media Enquiries"
                title="Need Media Access?"
                description="For press passes, interviews, images or club media enquiries, get in touch with our communications team."
              />
            </div>
            <Link
              href="/contact"
              className="mt-7 inline-flex shrink-0 items-center gap-2 rounded-md bg-[#ffd014] px-6 py-4 text-xs font-black uppercase tracking-wider text-[#02167f] transition-colors hover:bg-[#e9bd00] md:mt-0"
            >
              Get In Touch <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
