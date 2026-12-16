"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  ChevronRight,
  Play,
  Video,
  Image as ImageIcon,
  Shield,
} from "lucide-react";

import { formatDate } from "@/lib/utils";
import type { PublicMediaItem } from "@/lib/data/media-server";

interface MediaSectionProps {
  items: PublicMediaItem[];
}

export function MediaSection({ items }: MediaSectionProps) {
  if (!items.length) return null;

  return (
    <section className="relative overflow-hidden border-b-2 border-accent bg-primary py-16 sm:py-20 lg:py-24">
      {/* Background texture — matches MatchdayStrip */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 1px, transparent 14px)",
        }}
      />

      <div className="relative container-custom">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-[10px] sm:text-xs font-mono tracking-[0.2em] text-white/60 uppercase">
              Media Centre
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white uppercase">
              Latest <span className="text-[#ffd014]">Media</span>
            </h2>
            <p className="mt-2 max-w-md text-sm text-white/70">
              Highlights, interviews and moments from Sankara Nationals.
            </p>
          </div>

          <Link
            href="/media"
            className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white/70 transition-colors hover:text-white"
          >
            View all media
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Cards — 4 across */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, index) => {
            const isVideo = item.type === "video";

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="group relative overflow-hidden rounded-lg border border-white/15 bg-white/[0.06] backdrop-blur-sm transition-colors hover:border-white/30 hover:bg-white/[0.1]"
              >
                {/* Thumbnail */}
                <div className="relative aspect-video overflow-hidden bg-black/40">
                  {item.coverImage ? (
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      {isVideo ? (
                        <Video className="h-10 w-10 text-white/30" />
                      ) : (
                        <ImageIcon className="h-10 w-10 text-white/30" />
                      )}
                    </div>
                  )}

                  {/* Play overlay for videos */}
                  {isVideo && item.coverImage && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/30 transition-colors group-hover:bg-black/40">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#02167f] shadow-md">
                        <Play
                          size={18}
                          className="ml-0.5"
                          fill="currentColor"
                        />
                      </span>
                    </span>
                  )}

                  {/* Type badge */}
                  <span
                    className={`absolute left-3 top-3 rounded px-2 py-1 text-[10px] font-black uppercase tracking-widest ${
                      isVideo
                        ? "bg-[#ffd014] text-[#02167f]"
                        : "bg-white/15 text-white backdrop-blur-sm"
                    }`}
                  >
                    {isVideo ? "Video" : "Photos"}
                  </span>
                </div>

                {/* Body */}
                <div className="p-4">
                  <h3 className="line-clamp-2 text-sm font-bold uppercase tracking-wide text-white">
                    {item.title}
                  </h3>

                  {item.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/60">
                      {item.description}
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-white/50">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" />
                      {formatDate(item.date)}
                    </span>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#ffd014] transition-colors hover:text-white"
                    >
                      {isVideo ? "Watch" : "View"}
                      <ChevronRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
