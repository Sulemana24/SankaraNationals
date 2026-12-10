"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  MapPin,
  Plus,
  Search,
  Trophy,
  ArrowRight,
  Filter,
} from "lucide-react";

import { useMatches, useMatchStoreReady } from "@/lib/stores/match-store";

import MatchStatusBadge from "@/components/admin/matches/MatchStatusBadge";

type FixtureFilter = "All" | "Upcoming" | "Postponed";

function formatDate(date: string) {
  if (!date) return "Date not set";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(time: string) {
  if (!time) return "Time not set";

  const [hours, minutes] = time.split(":").map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time;

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function FixturesPage() {
  const matches = useMatches();
  const isReady = useMatchStoreReady();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FixtureFilter>("All");

  const fixtures = useMemo(() => {
    return matches
      .filter(
        (match) => match.status === "Upcoming" || match.status === "Postponed",
      )
      .filter((match) => {
        if (filter === "All") return true;
        return match.status === filter;
      })
      .filter((match) => {
        const query = search.trim().toLowerCase();

        if (!query) return true;

        return [
          match.id,
          match.homeTeam,
          match.awayTeam,
          match.competition,
          match.venue,
          match.season,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => {
        const dateA = new Date(
          `${a.matchDate}T${a.kickoffTime || "00:00"}`,
        ).getTime();

        const dateB = new Date(
          `${b.matchDate}T${b.kickoffTime || "00:00"}`,
        ).getTime();

        return dateA - dateB;
      });
  }, [matches, filter, search]);

  const upcomingCount = matches.filter(
    (match) => match.status === "Upcoming",
  ).length;

  const postponedCount = matches.filter(
    (match) => match.status === "Postponed",
  ).length;

  if (!isReady) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[#02167f]" />
          <p className="mt-3 text-sm text-slate-500">Loading fixtures...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-10">
      {/* Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#02167f]">
            Football Operations
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Fixtures
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage upcoming fixtures and scheduled club matches.
          </p>
        </div>

        <Link
          href="/admin/fixtures/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#03115e]"
        >
          <Plus size={18} />
          Schedule Fixture
        </Link>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Upcoming Fixtures
            </p>
            <div className="rounded-xl bg-blue-50 p-2.5 text-[#02167f]">
              <CalendarDays size={20} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-bold text-slate-900">
            {upcomingCount}
          </p>

          <p className="mt-1 text-xs text-slate-500">Scheduled matches</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Postponed Fixtures
            </p>
            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
              <Clock size={20} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-bold text-slate-900">
            {postponedCount}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Fixtures requiring rescheduling
          </p>
        </div>
      </div>

      {/* Directory */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Fixture Schedule
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {fixtures.length}{" "}
                {fixtures.length === 1 ? "fixture" : "fixtures"} found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative sm:w-72">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search fixtures..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#02167f] focus:bg-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter size={16} className="text-slate-400" />

                <select
                  value={filter}
                  onChange={(event) =>
                    setFilter(event.target.value as FixtureFilter)
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#02167f]"
                >
                  <option value="All">All Fixtures</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Postponed">Postponed</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Fixture cards */}
        <div className="divide-y divide-slate-100">
          {fixtures.map((fixture) => (
            <div
              key={fixture.id}
              className="p-5 transition hover:bg-slate-50/60 sm:p-6"
            >
              <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                {/* Date and competition */}
                <div className="flex items-start gap-4 xl:w-56">
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-blue-50 text-[#02167f]">
                    <CalendarDays size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {formatDate(fixture.matchDate)}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatTime(fixture.kickoffTime)}
                    </p>

                    <p className="mt-2 text-xs font-medium text-[#02167f]">
                      {fixture.competition}
                    </p>
                  </div>
                </div>

                {/* Teams */}
                <div className="flex-1">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
                    <div className="flex-1 text-center sm:text-right">
                      <p className="font-bold text-slate-900">
                        {fixture.homeTeam}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Home
                      </p>
                    </div>

                    <div className="flex items-center justify-center">
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-500">
                        VS
                      </span>
                    </div>

                    <div className="flex-1 text-center sm:text-left">
                      <p className="font-bold text-slate-900">
                        {fixture.awayTeam}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Away
                      </p>
                    </div>
                  </div>
                </div>

                {/* Venue and status */}
                <div className="flex flex-wrap items-center justify-between gap-3 xl:w-64 xl:justify-end">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPin size={15} className="shrink-0 text-slate-400" />
                      <span className="truncate">{fixture.venue}</span>
                    </div>

                    <div className="mt-2">
                      <MatchStatusBadge status={fixture.status} />
                    </div>
                  </div>

                  <Link
                    href={`/admin/matches/${fixture.id}`}
                    title="View fixture details"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-[#02167f] hover:text-[#02167f]"
                  >
                    Details
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          ))}

          {fixtures.length === 0 && (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <CalendarDays size={25} />
              </div>

              <h3 className="mt-4 font-semibold text-slate-900">
                No fixtures found
              </h3>

              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                Try another search or schedule a new fixture.
              </p>

              <Link
                href="/admin/fixtures/new"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#03115e]"
              >
                <Plus size={17} />
                Schedule Fixture
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
