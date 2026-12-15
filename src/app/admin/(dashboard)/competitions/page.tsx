"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChevronRight,
  Edit3,
  Plus,
  Search,
  Trophy,
  Users,
  X,
} from "lucide-react";

import {
  useCompetitions,
  useCompetitionStoreReady,
} from "@/lib/stores/competition-store";
import type {
  CompetitionStatus,
  CompetitionType,
} from "@/lib/types/competition";
import { useClubs, useClubStoreReady } from "@/lib/stores/club-store";

type StatusFilter = "All" | CompetitionStatus;
type TypeFilter = "All" | CompetitionType;

function statusStyle(status: CompetitionStatus) {
  switch (status) {
    case "Ongoing":
      return "bg-emerald-50 text-emerald-700";
    case "Upcoming":
      return "bg-blue-50 text-blue-700";
    case "Completed":
      return "bg-slate-100 text-slate-600";
    case "Archived":
      return "bg-amber-50 text-amber-700";
  }
}

function formatDate(date: string) {
  if (!date) return "Not set";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function CompetitionsPage() {
  const competitions = useCompetitions();
  const ready = useCompetitionStoreReady();

  const clubs = useClubs();
  const clubsReady = useClubStoreReady();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("All");

  const stats = useMemo(
    () => ({
      total: competitions.length,
      ongoing: competitions.filter((item) => item.status === "Ongoing").length,
      upcoming: competitions.filter((item) => item.status === "Upcoming")
        .length,
      completed: competitions.filter((item) => item.status === "Completed")
        .length,
    }),
    [competitions],
  );

  const filteredCompetitions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return competitions.filter((competition) => {
      const matchesSearch =
        !query ||
        competition.name.toLowerCase().includes(query) ||
        competition.shortName.toLowerCase().includes(query) ||
        competition.organizer.toLowerCase().includes(query) ||
        competition.region.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || competition.status === statusFilter;

      const matchesType =
        typeFilter === "All" || competition.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [competitions, search, statusFilter, typeFilter]);

  if (!ready || !clubsReady) {
    return (
      <div className="p-8 text-sm text-slate-500">Loading competitions...</div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-10">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Competitions
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage leagues, cups, tournaments and their seasons.
          </p>
        </div>

        <Link
          href="/admin/competitions/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#03115f]"
        >
          <Plus size={18} />
          New Competition
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total Competitions
            </p>
            <div className="rounded-xl bg-blue-50 p-2.5 text-[#02167f]">
              <Trophy size={19} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            All registered competitions
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Ongoing</p>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
              <CalendarDays size={19} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {stats.ongoing}
          </p>
          <p className="mt-1 text-xs text-slate-400">Currently in progress</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Upcoming</p>
            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
              <CalendarDays size={19} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {stats.upcoming}
          </p>
          <p className="mt-1 text-xs text-slate-400">Yet to commence</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Completed</p>
            <div className="rounded-xl bg-slate-100 p-2.5 text-slate-600">
              <Trophy size={19} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {stats.completed}
          </p>
          <p className="mt-1 text-xs text-slate-400">Finished competitions</p>
        </div>
      </div>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search competitions, organizers or regions..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(event.target.value as TypeFilter)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-[#02167f]"
          >
            <option value="All">All Types</option>
            <option value="League">League</option>
            <option value="Cup">Cup</option>
            <option value="Tournament">Tournament</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-[#02167f]"
          >
            <option value="All">All Statuses</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
            <option value="Archived">Archived</option>
          </select>
        </div>

        {(search || statusFilter !== "All" || typeFilter !== "All") && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500">
              Showing {filteredCompetitions.length} of {competitions.length}{" "}
              competitions
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
                setTypeFilter("All");
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#02167f] hover:underline"
            >
              <X size={14} />
              Clear filters
            </button>
          </div>
        )}
      </section>

      {/* Competition cards */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">All Competitions</h2>
          <span className="text-sm text-slate-500">
            {filteredCompetitions.length} results
          </span>
        </div>

        {filteredCompetitions.length > 0 ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {filteredCompetitions.map((competition) => {
              const currentSeason =
                competition.seasons.find(
                  (season) => season.id === competition.currentSeasonId,
                ) ?? competition.seasons[0];

              const participatingIds = new Set(
                (currentSeason?.participatingClubIds ?? []).map(String),
              );

              const clubCount = currentSeason
                ? clubs.filter((club) => participatingIds.has(String(club.id)))
                    .length
                : 0;

              return (
                <article
                  key={competition.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#02167f]">
                        <Trophy size={22} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-slate-900">
                          {competition.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {competition.shortName} · {competition.type}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                        competition.status,
                      )}`}
                    >
                      {competition.status}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-400">Organizer</p>
                      <p className="mt-1 line-clamp-1 text-sm font-medium text-slate-700">
                        {competition.organizer}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Format</p>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {competition.format}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Current Season</p>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {currentSeason?.name ?? "No season"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Participating Clubs
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-slate-700">
                        <Users size={14} />
                        {clubCount} clubs
                      </p>
                    </div>
                  </div>

                  {currentSeason && (
                    <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                      <CalendarDays size={15} />
                      {formatDate(currentSeason.startDate)}
                      <span>–</span>
                      {formatDate(currentSeason.endDate)}
                    </div>
                  )}

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <Link
                      href={`/admin/competitions/${competition.id}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#02167f] hover:underline"
                    >
                      View Details
                      <ChevronRight size={16} />
                    </Link>

                    <Link
                      href={`/admin/competitions/${competition.id}/edit`}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      <Edit3 size={14} />
                      Edit
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Trophy size={25} />
            </div>

            <h3 className="mt-4 font-bold text-slate-900">
              No competitions found
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              Try changing your search or filters, or create a new competition.
            </p>

            <Link
              href="/admin/competitions/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white"
            >
              <Plus size={17} />
              Create Competition
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
