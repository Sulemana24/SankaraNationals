import { Suspense } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Clock3, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { getUpcomingMatches } from "@/lib/data/matches-server";
import { formatDate, formatTime } from "@/lib/utils";

async function FixturesList() {
  const matches = await getUpcomingMatches(20);

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-custom">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#02167f]">
            The Schedule
          </p>
          <h2 className="mt-2 text-3xl font-black uppercase text-[#02167f]">
            Upcoming Matches
          </h2>
        </div>

        <div className="space-y-4">
          {matches.map((match) => (
            <Link
              href="/fixtures"
              key={match.id}
              className="group grid gap-5 rounded-lg border border-[#02167f]/10 p-5 transition-colors hover:border-[#ffd014] sm:grid-cols-[150px_1fr_auto] sm:items-center md:p-7"
            >
              <div className="flex items-center gap-3 sm:block">
                <CalendarDays className="h-5 w-5 text-[#b58b00] sm:mb-3" />
                <div>
                  <p className="font-bold text-[#02167f]">
                    {formatDate(match.match_date)}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {formatTime(match.kickoff_time)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#b58b00]">
                  {match.competition.short_name}
                </p>
                <h3 className="mt-2 text-base font-black uppercase text-[#02167f] sm:text-lg">
                  {match.home_team.name}
                  <span className="mx-2 font-medium text-gray-400">vs</span>
                  {match.away_team.name}
                </h3>
                <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                  <MapPin className="h-3.5 w-3.5" />
                  {match.venue}
                </p>
              </div>

              <div className="flex items-center justify-between sm:block sm:text-right">
                <span className="text-xs font-bold uppercase tracking-wider text-[#02167f]">
                  Upcoming
                </span>
                <ArrowRight className="h-4 w-4 text-[#b58b00] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}

          {matches.length === 0 && (
            <p className="rounded-lg bg-gray-50 p-8 text-center text-sm text-gray-500">
              No upcoming fixtures have been published yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function FixturesPage() {
  return (
    <>
      <PageHero
        eyebrow="Match Centre"
        title="Fixtures"
        description="Follow upcoming Sankara Nationals matches. Check match dates, kick-off times, competitions and venues."
        breadcrumbs={[{ label: "Football" }, { label: "Fixtures" }]}
      />
      <Suspense fallback={<div className="h-96" />}>
        <FixturesList />
      </Suspense>
    </>
  );
}