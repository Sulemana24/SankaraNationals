"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  Shield,
  Ticket,
  ChevronRight,
} from "lucide-react";

import { formatDate, formatTime } from "@/lib/utils";

interface NextMatch {
  id: string;
  homeTeam: {
    name: string;
    shortName: string;
    crestUrl: string | null;
    primaryColor: string;
  };
  awayTeam: {
    name: string;
    shortName: string;
    crestUrl: string | null;
    primaryColor: string;
  };
  competition: { name: string; shortName: string };
  matchDate: string;
  kickoffTime: string;
  venue: string;
  status: string;
}

interface MatchdayStripProps {
  nextMatch: NextMatch | null;
}

type MatchPhase =
  | "countdown"
  | "first-half"
  | "half-time"
  | "second-half"
  | "full-time";

interface MatchClock {
  phase: MatchPhase;
  minute: number;
  countdown: { days: number; hours: number; minutes: number; seconds: number };
}

const HALF_TIME_BREAK_MIN = 15;
const FULL_TIME_MIN = 90;

function parseKickoff(matchDate: string, kickoffTime: string): Date | null {
  if (!matchDate) return null;

  // matchDate already contains a time component
  if (matchDate.includes("T")) {
    const d = new Date(matchDate);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  // kickoffTime already contains a full datetime
  if (kickoffTime && kickoffTime.includes("T")) {
    const d = new Date(kickoffTime);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  // Combine date-only + time-only as local time.
  // Normalize "HH:MM" → "HH:MM:00" so the Date constructor doesn't fall back.
  const time = kickoffTime
    ? kickoffTime.length === 5
      ? `${kickoffTime}:00`
      : kickoffTime
    : "00:00:00";

  const d = new Date(`${matchDate}T${time}`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function computeClock(kickoff: Date, now: Date): MatchClock {
  const kickoffMs = kickoff.getTime();
  const nowMs = now.getTime();

  // Safety net: invalid dates must never be treated as "full time".
  if (!Number.isFinite(kickoffMs) || !Number.isFinite(nowMs)) {
    return {
      phase: "countdown",
      minute: 0,
      countdown: { days: 0, hours: 0, minutes: 0, seconds: 0 },
    };
  }

  const diffMs = kickoffMs - nowMs;

  // Before kickoff — countdown
  if (diffMs > 0) {
    return {
      phase: "countdown",
      minute: 0,
      countdown: {
        days: Math.floor(diffMs / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diffMs % (1000 * 60)) / 1000),
      },
    };
  }

  // After kickoff — compute match minute
  const elapsedMin = Math.floor((nowMs - kickoffMs) / 60000);

  if (elapsedMin < 45) {
    return {
      phase: "first-half",
      minute: elapsedMin + 1,
      countdown: { days: 0, hours: 0, minutes: 0, seconds: 0 },
    };
  }

  if (elapsedMin < 45 + HALF_TIME_BREAK_MIN) {
    return {
      phase: "half-time",
      minute: 45,
      countdown: { days: 0, hours: 0, minutes: 0, seconds: 0 },
    };
  }

  const secondHalfElapsed = elapsedMin - (45 + HALF_TIME_BREAK_MIN);

  if (secondHalfElapsed < 45) {
    return {
      phase: "second-half",
      minute: 45 + secondHalfElapsed + 1,
      countdown: { days: 0, hours: 0, minutes: 0, seconds: 0 },
    };
  }

  return {
    phase: "full-time",
    minute: FULL_TIME_MIN,
    countdown: { days: 0, hours: 0, minutes: 0, seconds: 0 },
  };
}

const ZERO_CLOCK: MatchClock = {
  phase: "countdown",
  minute: 0,
  countdown: { days: 0, hours: 0, minutes: 0, seconds: 0 },
};

export function MatchdayStrip({ nextMatch }: MatchdayStripProps) {
  const [clock, setClock] = useState<MatchClock>(ZERO_CLOCK);

  useEffect(() => {
    if (!nextMatch) return;

    const kickoff = parseKickoff(nextMatch.matchDate, nextMatch.kickoffTime);
    if (!kickoff) {
      console.error("MatchdayStrip: invalid match date/time", {
        id: nextMatch.id,
        matchDate: nextMatch.matchDate,
        kickoffTime: nextMatch.kickoffTime,
      });
      return;
    }

    const tick = () => setClock(computeClock(kickoff, new Date()));

    // Defer the first update out of the synchronous effect body
    const raf = requestAnimationFrame(tick);
    const interval = setInterval(tick, 1000);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(interval);
    };
  }, [nextMatch]);

  if (!nextMatch) {
    return null;
  }

  const isLive =
    clock.phase === "first-half" ||
    clock.phase === "half-time" ||
    clock.phase === "second-half";

  const phaseLabel =
    clock.phase === "first-half"
      ? "First Half"
      : clock.phase === "half-time"
        ? "Half Time"
        : clock.phase === "second-half"
          ? "Second Half"
          : clock.phase === "full-time"
            ? "Full Time"
            : null;

  return (
    <section className="relative overflow-hidden bg-secondary">
      {/* Background texture */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 1px, transparent 14px)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-secondary-dark/40 via-transparent to-secondary-dark/40" />

      <div className="relative container-custom py-10 sm:py-12 lg:py-14">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8">
          <div></div>

          {/* Left: match meta */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left w-full lg:w-auto lg:flex-1">
            <span className="text-[10px] sm:text-xs font-mono tracking-[0.2em] text-white/60 uppercase">
              {isLive ? "Live · " : "Next Match · "}
              {nextMatch.competition.name}
            </span>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 mt-1.5 text-white">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-white/70" />
                <span className="text-sm sm:text-base font-semibold">
                  {formatDate(nextMatch.matchDate)}
                </span>
              </span>
              <span className="hidden sm:inline text-white/30">·</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-white/70" />
                <span className="text-sm sm:text-base font-semibold">
                  {formatTime(nextMatch.kickoffTime)}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-1.5 mt-1 text-white/60 text-xs sm:text-sm">
              <MapPin className="w-3 h-3" />
              <span>{nextMatch.venue}</span>
            </div>
          </div>

          {/* Center: teams + countdown / live clock */}
          <div className="flex items-center justify-center gap-4 sm:gap-6 lg:gap-8 w-full lg:w-auto">
            {/* Home team */}
            <div className="flex flex-col items-center gap-2 flex-shrink-0">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/10 border border-white/25 flex items-center justify-center backdrop-blur-sm"
              >
                <Shield className="w-6 h-6 sm:w-7 sm:h-7 text-white/90" />
              </motion.div>
              <p className="text-[10px] sm:text-xs font-bold text-white uppercase tracking-[0.1em] max-w-[110px] text-center leading-tight">
                {nextMatch.homeTeam.name}
              </p>
            </div>

            {/* Centerpiece */}
            <div className="flex flex-col items-center gap-2">
              <div className="md:h-8"></div>

              {isLive ? (
                <>
                  <div className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-black/40 border border-white/20 backdrop-blur-sm">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                    </span>
                    <span className="text-lg sm:text-xl font-bold text-white tabular-nums leading-none">
                      {clock.minute}&apos;
                    </span>
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-mono tracking-[0.2em] text-white/70 uppercase">
                    {phaseLabel}
                  </span>
                </>
              ) : clock.phase === "full-time" ? (
                <span className="text-lg sm:text-xl font-bold text-white tabular-nums">
                  Full Time
                </span>
              ) : (
                <>
                  <div className="flex items-center gap-1 sm:gap-1.5">
                    {[
                      { v: clock.countdown.days, l: "D" },
                      { v: clock.countdown.hours, l: "H" },
                      { v: clock.countdown.minutes, l: "M" },
                      { v: clock.countdown.seconds, l: "S" },
                    ].map((t) => (
                      <div key={t.l} className="flex flex-col items-center">
                        <div className="w-9 h-10 sm:w-11 sm:h-12 bg-black/40 border border-white/20 rounded-md flex items-center justify-center backdrop-blur-sm">
                          <span className="text-base sm:text-lg font-bold text-white tabular-nums leading-none">
                            {String(t.v).padStart(2, "0")}
                          </span>
                        </div>
                        <span className="text-[9px] sm:text-[10px] text-white/50 mt-1 uppercase tracking-wider">
                          {t.l}
                        </span>
                      </div>
                    ))}
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-mono tracking-[0.2em] text-white/60 uppercase">
                    Until Kickoff
                  </span>
                </>
              )}

              <div className="md:h-8"></div>
            </div>

            {/* Away team */}
            <div className="flex flex-col items-center gap-2 flex-shrink-0">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/10 border border-white/25 flex items-center justify-center backdrop-blur-sm"
              >
                <Shield className="w-6 h-6 sm:w-7 sm:h-7 text-white/90" />
              </motion.div>
              <p className="text-[10px] sm:text-xs font-bold text-white uppercase tracking-[0.1em] max-w-[110px] text-center leading-tight">
                {nextMatch.awayTeam.name}
              </p>
            </div>
          </div>

          {/* Right: CTA */}
          <div className="flex flex-col items-center lg:items-end gap-2 w-full lg:w-auto lg:flex-1">
            <Link
              href="/fixtures"
              style={{ color: "#02167f" }}
              className="group inline-flex h-11 min-w-[160px] flex-shrink-0 items-center justify-center gap-2 rounded-md bg-white px-8 text-xs font-black uppercase tracking-[0.1em] shadow-sm transition-colors duration-200 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              <Ticket className="h-4 w-4" />
              Buy Tickets
            </Link>

            <Link
              href="/fixtures"
              className="group inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-white/70 transition-colors hover:text-white"
            >
              View all fixtures
              <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div></div>
        </div>
      </div>
    </section>
  );
}
