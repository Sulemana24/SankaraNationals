"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ChevronRight, MapPin } from "lucide-react";

import { formatTime } from "@/lib/utils";

interface Fixture {
  id: string;
  homeTeam: { name: string; shortName: string; primaryColor: string };
  awayTeam: { name: string; shortName: string; primaryColor: string };
  competition: { name: string; shortName: string };
  matchDate: string;
  kickoffTime: string;
  venue: string;
  status: string;
}

interface FixturesSectionProps {
  fixtures: Fixture[];
}

export function FixturesSection({ fixtures }: FixturesSectionProps) {
  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-custom">
        {/* Section heading */}
        <div className="mb-10 flex items-end justify-between gap-4 md:mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#02167f]">
              Fixtures
            </span>

            <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-[#02167f] md:text-4xl">
              Upcoming
            </h2>
          </div>

          <Link
            href="/fixtures"
            className="group inline-flex h-11 flex-shrink-0 items-center justify-center gap-2 rounded-md text-primary bg-white px-6 text-xs font-black uppercase tracking-[0.1em]  transition-colors duration-200 hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
          >
            All Fixtures
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Fixture list */}
        <div className="space-y-3">
          {fixtures.slice(0, 3).map((fixture, i) => (
            <motion.div
              key={fixture.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <div className="group flex items-center gap-4 rounded-lg border border-[#02167f]/10 bg-white p-4 transition-all duration-300 hover:border-[#ffd014] hover:shadow-sm sm:gap-6 sm:p-5 md:p-6">
                {/* Match date */}
                <div className="flex w-14 shrink-0 flex-col items-center justify-center border-r border-[#02167f]/10 pr-4 sm:w-16">
                  <span className="text-2xl font-black leading-none text-[#02167f] sm:text-3xl">
                    {new Date(fixture.matchDate).getDate()}
                  </span>

                  <span className="mt-2 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    {new Date(fixture.matchDate).toLocaleDateString("en-GB", {
                      month: "short",
                    })}
                  </span>
                </div>

                {/* Competition */}
                <div className="hidden w-24 shrink-0 sm:block">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#02167f]/60">
                    {fixture.competition.shortName}
                  </span>
                </div>

                {/* Teams and venue */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3">
                    <span className="truncate text-sm font-bold uppercase tracking-wide text-[#02167f] sm:text-base">
                      {fixture.homeTeam.name}
                    </span>

                    <span className="shrink-0 text-xs font-medium text-gray-400">
                      vs
                    </span>

                    <span className="truncate text-sm font-bold uppercase tracking-wide text-[#02167f] sm:text-base">
                      {fixture.awayTeam.name}
                    </span>
                  </div>

                  <p className="mt-2 flex items-center gap-1.5 truncate text-xs text-gray-400">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#02167f]/60" />
                    <span className="truncate">{fixture.venue}</span>
                  </p>
                </div>

                {/* Kick-off */}
                <div className="shrink-0 text-right">
                  <span className="block text-sm font-bold tabular-nums text-[#02167f] sm:text-base">
                    {formatTime(fixture.kickoffTime)}
                  </span>

                  <span className="mt-1 block text-[10px] font-bold uppercase tracking-wider text-[#b58b00]">
                    Upcoming
                  </span>
                </div>

                <ChevronRight className="hidden h-4 w-4 shrink-0 text-[#02167f]/40 transition-all group-hover:translate-x-1 group-hover:text-[#02167f] sm:block" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}