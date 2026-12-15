"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Edit3,
  MapPin,
  Trophy,
  Users,
  Trash2,
} from "lucide-react";

import {
  deleteCompetition,
  useCompetitions,
  useCompetitionStoreReady,
} from "@/lib/stores/competition-store";
import { useClubs, useClubStoreReady } from "@/lib/stores/club-store";
import type { Club } from "@/lib/types/club";

function statusStyle(status: string) {
  switch (status) {
    case "Ongoing":
    case "Active":
      return "bg-success/10 text-success-dark";
    case "Upcoming":
      return "bg-accent/20 text-accent-dark";
    case "Completed":
      return "bg-slate-100 text-slate-600";
    default:
      return "bg-warning/10 text-warning-dark";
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

interface CompetitionDetailClientProps {
  competitionId: string;
}

export default function CompetitionDetailClient({
  competitionId,
}: CompetitionDetailClientProps) {
  const router = useRouter();

  const competitions = useCompetitions();
  const competitionsReady = useCompetitionStoreReady();

  const clubs = useClubs();
  const clubsReady = useClubStoreReady();

  const competition = competitions.find((item) => item.id === competitionId);

  // Loading guard first — before any early return that would skip hooks
  if (!competitionsReady || !clubsReady) {
    return (
      <div className="p-8 text-sm text-slate-500">Loading competition...</div>
    );
  }

  if (!competition) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8">
        <h1 className="text-xl font-bold text-slate-900">
          Competition not found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          This competition may have been deleted or does not exist.
        </p>
        <Link
          href="/admin/competitions"
          className="mt-5 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
        >
          Back to Competitions
        </Link>
      </div>
    );
  }

  const currentSeason =
    competition.seasons.find(
      (season) => season.id === competition.currentSeasonId,
    ) ?? competition.seasons[0];

  const participatingClubs = clubs.filter((club) =>
    currentSeason?.participatingClubIds.includes(club.id),
  );

  const competitionName = competition.name;

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${competitionName}"? This will permanently delete the competition and its associated seasons.`,
    );

    if (!confirmed) return;

    const result = await deleteCompetition(competitionId);

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    router.push("/admin/competitions");
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-10">
      <div>
        <Link
          href="/admin/competitions"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-primary"
        >
          <ArrowLeft size={16} />
          Back to Competitions
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-white">
              <Trophy size={28} className="text-accent" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  {competition.name}
                </h1>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                    competition.status,
                  )}`}
                >
                  {competition.status}
                </span>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                {competition.shortName} · {competition.type} ·{" "}
                {competition.format}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href={`/admin/competitions/${competition.id}/edit`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
            >
              <Edit3 size={16} />
              Edit Competition
            </Link>

            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Trophy size={17} className="text-primary" />
            Competition Type
          </div>
          <p className="mt-3 text-lg font-bold text-slate-900">
            {competition.type}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <CalendarDays size={17} className="text-primary" />
            Seasons
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {competition.seasons.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Users size={17} className="text-primary" />
            Participating Clubs
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {participatingClubs.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <MapPin size={17} className="text-primary" />
            Region
          </div>
          <p className="mt-3 text-lg font-bold text-slate-900">
            {competition.region}
          </p>
        </div>
      </div>

      {/* Competition information */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-bold text-slate-900">Competition Information</h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Organizer
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {competition.organizer}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Competition Format
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {competition.format}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Short Name
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {competition.shortName}
            </p>
          </div>
        </div>

        {competition.description && (
          <div className="mt-5 border-t border-slate-100 pt-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Description
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {competition.description}
            </p>
          </div>
        )}
      </section>

      {/* Current season */}
      {currentSeason ? (
        <>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">Current Season</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Season information and participating clubs.
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                  currentSeason.status,
                )}`}
              >
                {currentSeason.status}
              </span>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Season
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {currentSeason.name}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Start Date
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {formatDate(currentSeason.startDate)}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  End Date
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {formatDate(currentSeason.endDate)}
                </p>
              </div>
            </div>
          </section>

          {/* Participating clubs */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">
                  Participating Clubs
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Clubs registered for {currentSeason.name}.
                </p>
              </div>

              <span className="rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-primary">
                {participatingClubs.length} Clubs
              </span>
            </div>

            {participatingClubs.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {participatingClubs.map((club: Club) => (
                  <div
                    key={club.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 p-4"
                  >
                    {club.crestUrl ? (
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg">
                        <Image
                          src={club.crestUrl}
                          alt={`${club.name} crest`}
                          fill
                          sizes="44px"
                          className="object-contain"
                        />
                      </div>
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white">
                        {club.shortName}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {club.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {club.location}, {club.region}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
                No participating clubs have been added to this season.
              </p>
            )}
          </section>
        </>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-bold text-slate-900">No Season Available</h2>
          <p className="mt-2 text-sm text-slate-500">
            Edit this competition to add its first season.
          </p>
        </section>
      )}

      {/* All seasons */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-bold text-slate-900">All Seasons</h2>

        <div className="mt-4 space-y-3">
          {competition.seasons.map((season) => (
            <div
              key={season.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
            >
              <div>
                <p className="font-semibold text-slate-800">
                  {season.name}
                  {season.id === competition.currentSeasonId && (
                    <span className="ml-2 rounded-full bg-accent/20 px-2 py-1 text-[10px] font-semibold text-primary">
                      Current
                    </span>
                  )}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatDate(season.startDate)} – {formatDate(season.endDate)}
                  {" · "}
                  {season.participatingClubIds.length} clubs
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                  season.status,
                )}`}
              >
                {season.status}
              </span>
            </div>
          ))}

          {competition.seasons.length === 0 && (
            <p className="text-sm text-slate-500">
              No seasons have been created yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
