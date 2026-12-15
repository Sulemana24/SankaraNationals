"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  MapPin,
  Plus,
  Search,
  Download,
  Trophy,
  Radio,
  CheckCircle2,
  Pencil,
  Trash2,
  Eye,
  Filter,
  X,
} from "lucide-react";

import {
  deleteMatch,
  useMatches,
  useMatchStoreReady,
} from "@/lib/stores/match-store";

import type { Match, MatchStatus } from "@/lib/types/match";

import MatchStatusBadge from "@/components/admin/matches/MatchStatusBadge";
import DeleteMatchDialog from "@/components/admin/matches/DeleteMatchDialog";

const statusFilters = [
  "All",
  "Upcoming",
  "Live",
  "Completed",
  "Postponed",
  "Cancelled",
] as const;

type StatusFilter = (typeof statusFilters)[number];

function formatMatchDate(date: string) {
  if (!date) return "Date not set";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatMatchTime(time: string) {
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

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  iconClass,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  description: string;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-xl p-2.5 ${iconClass}`}>
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function exportMatches(matches: Match[]) {
  const headers = [
    "Match ID",
    "Competition",
    "Season",
    "Home Team",
    "Away Team",
    "Date",
    "Kickoff",
    "Venue",
    "Status",
    "Home Score",
    "Away Score",
  ];

  const rows = matches.map((match) => [
    match.id,
    match.competitionName ?? match.competition,
    match.seasonName ?? match.season,
    match.homeTeam,
    match.awayTeam,
    match.matchDate,
    match.kickoffTime,
    match.venue,
    match.status,
    match.homeScore ?? "",
    match.awayScore ?? "",
  ]);

  const csv = [headers, ...rows]
    .map((row) =>
      row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "sankara-matches.csv";
  link.click();

  URL.revokeObjectURL(url);
}

export default function MatchesPage() {
  const matches = useMatches();
  const isReady = useMatchStoreReady();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  const [showFilters, setShowFilters] = useState(false);

  const stats = useMemo(() => {
    return {
      total: matches.length,
      upcoming: matches.filter((m) => m.status === "Upcoming").length,
      live: matches.filter((m) => m.status === "Live").length,
      completed: matches.filter((m) => m.status === "Completed").length,
    };
  }, [matches]);

  const filteredMatches = useMemo(() => {
    const query = search.trim().toLowerCase();

    return matches
      .filter((match) => {
        const matchesSearch =
          !query ||
          [
            match.id,
            match.competitionName ?? match.competition,
            match.seasonName ?? match.season,
            match.homeTeam,
            match.awayTeam,
            match.venue,
          ]
            .join(" ")
            .toLowerCase()
            .includes(query);

        const matchesStatus =
          statusFilter === "All" || match.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const dateA = new Date(
          `${a.matchDate}T${a.kickoffTime || "00:00"}`,
        ).getTime();

        const dateB = new Date(
          `${b.matchDate}T${b.kickoffTime || "00:00"}`,
        ).getTime();

        return dateB - dateA;
      });
  }, [matches, search, statusFilter]);

  async function handleDelete(id: string) {
    const result = await deleteMatch(id);

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    setSelectedMatch(null);
  }

  if (!isReady) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[#02167f]" />
          <p className="mt-3 text-sm text-slate-500">Loading matches...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-10">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#02167f]">Club Management</p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Matches
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Schedule, manage and monitor your club matches.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => exportMatches(filteredMatches)}
            disabled={filteredMatches.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} />
            Export CSV
          </button>

          <Link
            href="/admin/matches/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#03115e]"
          >
            <Plus size={18} />
            Schedule Match
          </Link>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Matches"
          value={stats.total}
          description="All recorded matches"
          icon={Trophy}
          iconClass="bg-blue-50 text-[#02167f]"
        />

        <StatCard
          title="Upcoming"
          value={stats.upcoming}
          description="Scheduled fixtures"
          icon={CalendarDays}
          iconClass="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Live Matches"
          value={stats.live}
          description="Currently in progress"
          icon={Radio}
          iconClass="bg-red-50 text-red-600"
        />

        <StatCard
          title="Completed"
          value={stats.completed}
          description="Finished matches"
          icon={CheckCircle2}
          iconClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Match directory */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Match Directory
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredMatches.length}{" "}
                {filteredMatches.length === 1 ? "match" : "matches"} found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1 sm:w-72">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search matches..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#02167f] focus:bg-white"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Filter size={16} />
                Filters
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {statusFilters.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    statusFilter === status
                      ? "bg-[#02167f] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {status}
                </button>
              ))}

              {(search || statusFilter !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("All");
                  }}
                  className="ml-1 inline-flex items-center gap-1 px-2 py-2 text-xs font-semibold text-red-600 hover:text-red-700"
                >
                  <X size={14} />
                  Clear
                </button>
              )}
            </div>
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Match</th>
                <th className="px-5 py-4">Competition</th>
                <th className="px-5 py-4">Date & Time</th>
                <th className="px-5 py-4">Venue</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredMatches.map((match) => (
                <tr key={match.id} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="min-w-52">
                      <p className="font-semibold text-slate-900">
                        {match.homeTeam}
                      </p>

                      <div className="my-1 flex items-center gap-2">
                        <span className="text-xs text-slate-400">vs</span>

                        {match.status === "Completed" ||
                        match.status === "Live" ? (
                          <span className="text-sm font-bold text-[#02167f]">
                            {match.homeScore ?? 0} - {match.awayScore ?? 0}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Match fixture
                          </span>
                        )}
                      </div>

                      <p className="font-semibold text-slate-900">
                        {match.awayTeam}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">{match.id}</p>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-slate-800">
                      {match.competitionName ?? match.competition}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {match.seasonName ?? match.season}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-700">
                      <CalendarDays size={15} className="text-slate-400" />
                      {formatMatchDate(match.matchDate)}
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <Clock size={14} />
                      {formatMatchTime(match.kickoffTime)}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex max-w-48 items-start gap-2 text-sm text-slate-600">
                      <MapPin
                        size={15}
                        className="mt-0.5 shrink-0 text-slate-400"
                      />
                      <span>{match.venue}</span>
                    </div>

                    <p className="mt-1 pl-5 text-xs text-slate-400">
                      {match.venueType}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <MatchStatusBadge status={match.status} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/matches/${match.id}`}
                        title="View match"
                        className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-[#02167f]"
                      >
                        <Eye size={17} />
                      </Link>

                      <Link
                        href={`/admin/matches/${match.id}/edit`}
                        title="Edit match"
                        className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-600"
                      >
                        <Pencil size={17} />
                      </Link>

                      <button
                        type="button"
                        title="Delete match"
                        onClick={() => setSelectedMatch(match)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="space-y-3 p-4 lg:hidden">
          {filteredMatches.map((match) => (
            <div
              key={match.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-400">
                  {match.id}
                </span>
                <MatchStatusBadge status={match.status} />
              </div>

              <div className="my-4 text-center">
                <p className="font-bold text-slate-900">{match.homeTeam}</p>

                <p className="my-2 text-xl font-bold text-[#02167f]">
                  {match.status === "Completed" || match.status === "Live"
                    ? `${match.homeScore ?? 0} - ${match.awayScore ?? 0}`
                    : "VS"}
                </p>

                <p className="font-bold text-slate-900">{match.awayTeam}</p>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                <p className="flex items-center gap-2 text-xs text-slate-500">
                  <Trophy size={14} />
                  {match.competitionName ?? match.competition} ·{" "}
                  {match.seasonName ?? match.season}
                </p>

                <p className="flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays size={14} />
                  {formatMatchDate(match.matchDate)} ·{" "}
                  {formatMatchTime(match.kickoffTime)}
                </p>

                <p className="flex items-center gap-2 text-xs text-slate-500">
                  <MapPin size={14} />
                  {match.venue}
                </p>
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                <Link
                  href={`/admin/matches/${match.id}`}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#02167f]"
                >
                  <Eye size={15} />
                  View
                </Link>

                <Link
                  href={`/admin/matches/${match.id}/edit`}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700"
                >
                  <Pencil size={15} />
                  Edit
                </Link>

                <button
                  type="button"
                  onClick={() => setSelectedMatch(match)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600"
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {filteredMatches.length === 0 && (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <CalendarDays size={25} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No matches found
            </h3>

            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              {search || statusFilter !== "All"
                ? "Try changing your search or filters."
                : "Start by scheduling your club's first match."}
            </p>

            {!search && statusFilter === "All" && (
              <Link
                href="/admin/matches/new"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#03115e]"
              >
                <Plus size={17} />
                Schedule Match
              </Link>
            )}
          </div>
        )}
      </section>

      <DeleteMatchDialog
        match={selectedMatch}
        onClose={() => setSelectedMatch(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
