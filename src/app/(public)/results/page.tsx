import { Suspense } from "react";
import { Shield, Trophy } from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { getLastMatch } from "@/lib/data/matches-server";
import { formatDate, formatScore } from "@/lib/utils";

async function LastResult() {
  const lastMatch = await getLastMatch();

  if (!lastMatch) {
    return (
      <p className="rounded-lg bg-gray-50 p-8 text-center text-sm text-gray-500">
        No match results have been published yet.
      </p>
    );
  }

  return (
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
            {lastMatch.competition.short_name} ·{" "}
            {formatDate(lastMatch.match_date)}
          </p>

          <div className="mt-10 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
            <div className="text-center">
              <Shield className="mx-auto h-10 w-10 text-[#ffd014] sm:h-14 sm:w-14" />
              <h3 className="mt-4 text-sm font-bold uppercase text-white sm:text-lg">
                {lastMatch.home_team.name}
              </h3>
              <p className="mt-1 text-[10px] uppercase tracking-widest text-white/50">
                Home
              </p>
            </div>

            <p className="whitespace-nowrap text-4xl font-black text-white sm:text-6xl">
              {formatScore(lastMatch.home_score, lastMatch.away_score)}
            </p>

            <div className="text-center">
              <Shield className="mx-auto h-10 w-10 text-[#ffd014] sm:h-14 sm:w-14" />
              <h3 className="mt-4 text-sm font-bold uppercase text-white sm:text-lg">
                {lastMatch.away_team.name}
              </h3>
              <p className="mt-1 text-[10px] uppercase tracking-widest text-white/50">
                Away
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ResultsPage() {
  return (
    <>
      <PageHero
        eyebrow="Match Centre"
        title="Results"
        description="Follow Sankara Nationals match results and keep track of the club's performances."
        breadcrumbs={[{ label: "Football" }, { label: "Results" }]}
      />
      <Suspense fallback={<div className="h-64" />}>
        <LastResult />
      </Suspense>
    </>
  );
}