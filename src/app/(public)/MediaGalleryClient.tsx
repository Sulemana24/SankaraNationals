"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Image as ImageIcon,
  Video,
  ChevronRight,
  ArrowRight,
  Play,
} from "lucide-react";
import { SectionHeading } from "@/components/public/SectionHeading";
import { cn, formatDate } from "@/lib/utils";
import type { PublicMediaItem } from "@/lib/data/media-server";

const mediaTypes = [
  { value: "all", label: "All Media" },
  { value: "photos", label: "Photos" },
  { value: "video", label: "Videos" },
];

export function MediaGalleryClient({ items }: { items: PublicMediaItem[] }) {
  const [selectedType, setSelectedType] = useState("all");

  const filtered =
    selectedType === "all"
      ? items
      : items.filter((i) => i.type === selectedType);

  return (
    <>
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

          {filtered.length === 0 ? (
            <div className="mt-10 rounded-xl border border-dashed border-[#02167f]/15 bg-white px-6 py-16 text-center">
              <ImageIcon className="mx-auto h-12 w-12 text-[#02167f]/20" />
              <p className="mt-4 text-sm text-gray-500">
                No media has been published yet. Check back soon.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => {
                const isVideo = item.type === "video";
                return (
                  <article
                    key={item.id}
                    className="group overflow-hidden rounded-xl border border-[#02167f]/10 bg-white"
                  >
                    {/* Cover */}
                    <div className="relative aspect-video overflow-hidden bg-primary">
                      {item.coverImage ? (
                        <img
                          src={item.coverImage}
                          alt={item.title}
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

                      {isVideo && item.coverImage && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-[#02167f] shadow-md">
                            <Play
                              size={18}
                              className="ml-0.5"
                              fill="currentColor"
                            />
                          </span>
                        </span>
                      )}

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
                    </div>

                    {/* Body */}
                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-3">
                        {item.galleryTitle && (
                          <span className="text-xs font-bold uppercase tracking-wider text-[#b58b00]">
                            {item.galleryTitle}
                          </span>
                        )}
                        <time className="ml-auto text-xs text-gray-400">
                          {formatDate(item.date)}
                        </time>
                      </div>

                      <h3 className="mt-3 text-lg font-bold text-[#02167f]">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-2 line-clamp-3 text-sm leading-7 text-gray-600">
                          {item.description}
                        </p>
                      )}

                      <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                          {isVideo ? "Watch Video" : "View Gallery"}
                        </span>
                        {isVideo ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-[#02167f] hover:text-[#b58b00]"
                          >
                            Watch <ChevronRight className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <Link
                            href={item.url}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-[#02167f] hover:text-[#b58b00]"
                          >
                            View <ChevronRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
