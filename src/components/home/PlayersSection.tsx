"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Users } from "lucide-react";
import { PrimaryLink } from "./PrimaryLink";

interface Player {
  id: string;
  squadNumber: number;
  firstName: string;
  lastName: string;
  position: "GK" | "DEF" | "MID" | "FWD";
  nationality: string;
  photoUrl: string | null;
  appearances: number;
  goals: number;
  assists: number;
}

interface PlayersSectionProps {
  players: Player[];
}

export function PlayersSection({ players }: PlayersSectionProps) {
  return (
    <section className="bg-primary py-16 md:py-24">
      <div className="container-custom">
        {/* Section heading */}
        <div className="mb-10 flex items-end justify-between gap-4 md:mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#ffd014]">
              First Team
            </span>

            <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-white md:text-4xl">
              Featured Players
            </h2>
          </div>

          <Link
            href="/players"
            className="group inline-flex h-11 flex-shrink-0 items-center justify-center gap-2 rounded-md text-white px-6 text-xs font-black uppercase tracking-[0.1em]  transition-colors duration-200 hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
          >
            Full Squad <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Player cards */}
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-6">
          {players.map((player, i) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <Link href={`/players/${player.id}`} className="group block">
                {/* Player image */}
                <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-white/10">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="select-none text-[110px] font-black leading-none text-white/[0.06]">
                      {player.squadNumber}
                    </span>
                  </div>

                  {player.photoUrl ? (
                    <img
                      src={player.photoUrl}
                      alt={`${player.lastName} - Sankara Nationals player`}
                      className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Users className="h-16 w-16 text-white/30" />
                    </div>
                  )}

                  <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#02167f] via-[#02167f]/50 to-transparent" />

                  {/* Position */}
                  <span className="absolute left-3 top-3 rounded-sm border border-white/20 bg-[#02167f]/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                    {player.position}
                  </span>

                  {/* Squad number */}
                  <span className="absolute right-3 top-3 text-xl font-black text-[#ffd014]">
                    {player.squadNumber}
                  </span>

                  {/* Player information */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                    <h3 className="text-sm font-bold uppercase leading-tight tracking-wide text-white sm:text-base">
                      {player.lastName}
                    </h3>

                    <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-white/60">
                      {player.nationality}
                    </p>

                    <div className="mt-3 flex items-center gap-2 border-t border-white/20 pt-2 text-[10px] font-medium text-white/80">
                      <span>{player.appearances} Apps</span>
                      <span className="text-white/30">|</span>
                      <span>{player.goals}G</span>
                      <span>{player.assists}A</span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
