"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PrimaryLink } from "./PrimaryLink";

interface Sponsor {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  category: string;
  tier: string;
}

interface SponsorsSectionProps {
  sponsors: Sponsor[];
}

export function SponsorsSection({ sponsors }: SponsorsSectionProps) {
  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-custom">
        {/* Section heading */}
        <div className="mb-10 text-center md:mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#02167f]">
            Partners
          </span>

          <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-[#02167f] md:text-4xl">
            Our Partners
          </h2>

          <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-[#ffd014]" />
        </div>

        {/* Sponsor logos */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {sponsors.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
              className="group flex h-20 items-center justify-center rounded-lg border border-[#02167f]/10 bg-white p-4 transition-all duration-300 hover:border-[#ffd014] hover:bg-[#02167f]/[0.02] sm:h-24"
            >
              {s.logo_url ? (
                <img
                  src={s.logo_url}
                  alt={s.name}
                  className="max-h-10 max-w-[85%] object-contain grayscale opacity-60 transition-all duration-300 group-hover:grayscale-0 group-hover:opacity-100"
                />
              ) : (
                <span className="text-center text-xs font-bold uppercase tracking-wider text-[#02167f]/60 transition-colors group-hover:text-[#02167f]">
                  {s.name}
                </span>
              )}
            </motion.div>
          ))}
        </div>

        {/* All partners link */}
        <div className="mt-10 text-center">
          <PrimaryLink href="/sponsors" variant="ghost" size="sm">
            View All Partners
            <ArrowRight className="h-4 w-4" />
          </PrimaryLink>
        </div>
      </div>
    </section>
  );
}