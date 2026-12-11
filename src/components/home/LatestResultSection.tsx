"use client";

import { motion } from "framer-motion";
import { ArrowRight, Shield } from "lucide-react";
import { PrimaryLink } from "./PrimaryLink";
import { formatScore } from "@/lib/utils";

interface LastMatch {
  id: string;
  homeTeam: { name: string; shortName: string; primaryColor: string };
  awayTeam: { name: string; shortName: string; primaryColor: string };
  competition: { name: string; shortName: string };
  matchDate: string;
  kickoffTime: string;
  homeScore: number | null;
  awayScore: number | null;
  status: string;
}

interface LatestResultSectionProps {
  lastMatch: LastMatch | null;
}

export function LatestResultSection({ lastMatch }: LatestResultSectionProps) {
  if (!lastMatch) {
    return null;
  }

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-custom">
        {/* Section heading */}
        <div className="mb-10 flex items-end justify-between gap-4 md:mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#02167f]">
              Matchday
            </span>

            <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-primary md:text-4xl">
              Latest Result
            </h2>
          </div>

          <PrimaryLink href="/results" variant="ghost" size="sm">
            All Results <ArrowRight className="h-4 w-4" />
          </PrimaryLink>
        </div>

        {/* Result */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="overflow-hidden rounded-xl bg-[#02167f]"
        >
          <div className="grid items-center gap-10 px-6 py-12 sm:px-10 md:grid-cols-[1fr_auto_1fr] md:gap-8 md:px-14 md:py-16">
            {/* Home team */}
            <div className="text-center md:text-right">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/10 md:ml-auto md:mr-0">
                <Shield className="h-10 w-10 text-[#ffd014]" />
              </div>

              <h3 className="mt-5 text-lg font-bold uppercase tracking-wide text-white sm:text-xl">
                {lastMatch.homeTeam.name}
              </h3>
              <p className="mt-1 text-xs font-medium uppercase tracking-widest text-white/60">
                Home
              </p>
            </div>

            {/* Score */}
            <div className="text-center">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#ffd014]">
                Full Time
              </p>

              <div className="whitespace-nowrap text-5xl font-black leading-none tracking-tight text-white sm:text-6xl md:text-7xl">
                {formatScore(lastMatch.homeScore, lastMatch.awayScore)}
              </div>

              <div className="mt-5 inline-flex items-center rounded-full bg-white/10 px-4 py-2">
                <span className="text-xs font-medium uppercase tracking-wider text-white/80">
                  {lastMatch.competition.shortName}
                </span>
              </div>
            </div>

            {/* Away team */}
            <div className="text-center md:text-left">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/10 md:ml-0 md:mr-auto">
                <Shield className="h-10 w-10 text-[#ffd014]" />
              </div>

              <h3 className="mt-5 text-lg font-bold uppercase tracking-wide text-white sm:text-xl">
                {lastMatch.awayTeam.name}
              </h3>
              <p className="mt-1 text-xs font-medium uppercase tracking-widest text-white/60">
                Away
              </p>
            </div>
          </div>

          {/* Yellow bottom accent */}
          <div className="h-1 w-full bg-[#ffd014]" />
        </motion.div>
      </div>
    </section>
  );
}