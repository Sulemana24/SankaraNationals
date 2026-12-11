import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Shield } from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { getPlayers } from "@/lib/data/players-server";

async function PlayersList() {
  const players = await getPlayers();

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-custom">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#02167f]">
              The Players
            </p>
            <h2 className="mt-2 text-3xl font-black uppercase text-[#02167f]">
              First Team Squad
            </h2>
          </div>
          <span className="text-sm font-bold text-gray-400">
            {players.length} Players
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {players.map((player) => (
            <Link
              key={player.id}
              href={`/players/${player.id}`}
              className="group overflow-hidden rounded-lg bg-[#02167f]"
            >
              <div className="relative aspect-[3/4] overflow-hidden">
                {player.photo_url ? (
                  <img
                    src={player.photo_url}
                    alt={player.last_name}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Shield className="h-16 w-16 text-[#ffd014]/50" />
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded bg-[#ffd014] px-2 py-1 text-[10px] font-bold uppercase text-[#02167f]">
                  {player.position}
                </span>
                <span className="absolute bottom-2 right-3 text-5xl font-black text-white/30">
                  {player.squad_number}
                </span>
              </div>

              <div className="p-4">
                <h3 className="font-bold uppercase text-white">
                  {player.last_name}
                </h3>
                <p className="mt-1 text-xs text-white/60">
                  {player.nationality}
                </p>
                <div className="mt-4 flex justify-between border-t border-white/15 pt-3 text-[10px] text-white/70">
                  <span>{player.appearances} Apps</span>
                  <span>
                    {player.goals}G · {player.assists}A
                  </span>
                </div>
                <span className="mt-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#ffd014]">
                  View Profile <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function PlayersPage() {
  return (
    <>
      <PageHero
        eyebrow="The Squad"
        title="First Team"
        description="Meet the players representing Sankara Nationals. Explore the squad, their positions and individual profiles."
        breadcrumbs={[{ label: "Football" }, { label: "First Team" }]}
      />
      <Suspense fallback={<div className="h-96" />}>
        <PlayersList />
      </Suspense>
    </>
  );
}