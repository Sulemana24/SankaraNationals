"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  Shield,
  ChevronRight,
  Trophy,
} from "lucide-react";

import { formatDate, formatTime } from "@/lib/utils";

interface FinishedMatch {
  id: string;
  homeTeam: { name: string; shortName: string; primaryColor: string };
  awayTeam: { name: string; shortName: string; primaryColor: string };
  competition: { name: string; shortName: string };
  matchDate: string;
  kickoffTime: string;
  homeScore: number | null;
  awayScore: number | null;
  venue: string;
  status: string;
}

interface FinishedMatchesSectionProps {
  matches: FinishedMatch[];
}

export function FinishedMatchesSection({
  matches,
}: FinishedMatchesSectionProps) {
  if (!matches.length) return null;

  return (
    <section className="relative overflow-hidden bg-background py-16 sm:py-20 lg:py-24">
      {/* Subtle top divider */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="relative container-custom">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-[10px] sm:text-xs font-mono tracking-[0.2em] text-muted-foreground uppercase">
              Matchday · Results
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-foreground uppercase">
              Recent <span className="text-primary">Results</span>
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              The final whistle. Every score, every moment, every result.
            </p>
          </div>

          <Link
            href="/results"
            className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground/70 transition-colors hover:text-primary"
          >
            View all results
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Grid */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((m, index) => {
            const homeWon =
              m.homeScore != null &&
              m.awayScore != null &&
              m.homeScore > m.awayScore;
            const awayWon =
              m.homeScore != null &&
              m.awayScore != null &&
              m.awayScore > m.homeScore;
            const isDraw =
              m.homeScore != null &&
              m.awayScore != null &&
              m.homeScore === m.awayScore;

            return (
              <motion.article
                key={m.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group relative overflow-hidden rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
              >
                {/* Competition bar */}
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-mono tracking-[0.15em] text-muted-foreground uppercase">
                    <Trophy className="h-3 w-3" />
                    {m.competition.shortName || m.competition.name}
                  </span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    FT
                  </span>
                </div>

                {/* Scoreline */}
                <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  {/* Home */}
                  <div className="flex flex-col items-center gap-2 min-w-0">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted/50"
                      style={{
                        borderColor: homeWon
                          ? m.homeTeam.primaryColor
                          : undefined,
                      }}
                    >
                      <Shield className="h-5 w-5 text-foreground/70" />
                    </div>
                    <p
                      className={`w-full truncate text-center text-[11px] sm:text-xs font-bold uppercase tracking-wide ${
                        homeWon ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {m.homeTeam.shortName || m.homeTeam.name}
                    </p>
                  </div>

                  {/* Score */}
                  <div className="flex items-center gap-1.5 px-2">
                    <span
                      className={`text-2xl sm:text-3xl font-black tabular-nums leading-none ${
                        homeWon ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {m.homeScore ?? "-"}
                    </span>
                    <span className="text-lg font-bold text-muted-foreground/50">
                      :
                    </span>
                    <span
                      className={`text-2xl sm:text-3xl font-black tabular-nums leading-none ${
                        awayWon ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {m.awayScore ?? "-"}
                    </span>
                  </div>

                  {/* Away */}
                  <div className="flex flex-col items-center gap-2 min-w-0">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted/50"
                      style={{
                        borderColor: awayWon
                          ? m.awayTeam.primaryColor
                          : undefined,
                      }}
                    >
                      <Shield className="h-5 w-5 text-foreground/70" />
                    </div>
                    <p
                      className={`w-full truncate text-center text-[11px] sm:text-xs font-bold uppercase tracking-wide ${
                        awayWon ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {m.awayTeam.shortName || m.awayTeam.name}
                    </p>
                  </div>
                </div>

                {/* Result label */}
                <div className="mt-3 text-center">
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
                    {isDraw
                      ? "Draw"
                      : homeWon
                        ? `${m.homeTeam.shortName || m.homeTeam.name} win`
                        : awayWon
                          ? `${m.awayTeam.shortName || m.awayTeam.name} win`
                          : "Result"}
                  </span>
                </div>

                {/* Meta */}
                <div className="mt-4 space-y-1.5 border-t border-border pt-3 text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3 w-3 shrink-0" />
                    <span>{formatDate(m.matchDate)}</span>
                    <span className="text-muted-foreground/40">·</span>
                    <Clock className="h-3 w-3 shrink-0" />
                    <span>{formatTime(m.kickoffTime)}</span>
                  </div>
                  {m.venue && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{m.venue}</span>
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
