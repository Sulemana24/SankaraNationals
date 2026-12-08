import { Shield, Trophy } from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { lastMatch } from "@/components/home/data";
import { formatDate, formatScore } from "@/lib/utils";

export default function ResultsPage() {
  return (
    <>
      <PageHero
        eyebrow="Match Centre"
        title="Results"
        description="Follow Sankara Nationals match results and keep track of the club's performances."
        breadcrumbs={[{ label: "Football" }, { label: "Results" }]}
      />

      <section className="bg-white py-16 md:py-24">
        <div className="container-custom">
          <p className="text-xs font-bold uppercase tracking-widest text-[#02167f]">
            Latest Match
          </p>
          <h2 className="mt-2 text-3xl font-black uppercase text-[#02167f]">
            Recent Result
          </h2>

          <div className="mt-10 rounded-xl bg-[#02167f] p-7 sm:p-10 md:p-14">
            <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest text-[#ffd014]">
              <Trophy className="h-4 w-4" />
              Full Time
            </div>

            <p className="mt-3 text-center text-xs text-white/60">
              {lastMatch.competition.shortName} ·{" "}
              {formatDate(lastMatch.matchDate)}
            </p>

            <div className="mt-10 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
              <div className="text-center">
                <Shield className="mx-auto h-10 w-10 text-[#ffd014] sm:h-14 sm:w-14" />
                <h3 className="mt-4 text-sm font-bold uppercase text-white sm:text-lg">
                  {lastMatch.homeTeam.name}
                </h3>
                <p className="mt-1 text-[10px] uppercase tracking-widest text-white/50">
                  Home
                </p>
              </div>

              <p className="whitespace-nowrap text-4xl font-black text-white sm:text-6xl">
                {formatScore(lastMatch.homeScore, lastMatch.awayScore)}
              </p>

              <div className="text-center">
                <Shield className="mx-auto h-10 w-10 text-[#ffd014] sm:h-14 sm:w-14" />
                <h3 className="mt-4 text-sm font-bold uppercase text-white sm:text-lg">
                  {lastMatch.awayTeam.name}
                </h3>
                <p className="mt-1 text-[10px] uppercase tracking-widest text-white/50">
                  Away
                </p>
              </div>
            </div>
          </div>

          <p className="mt-8 text-sm leading-7 text-gray-500">
            More match results will appear here as they are added to the
            club&apos;s results records.
          </p>
        </div>
      </section>
    </>
  );
}
