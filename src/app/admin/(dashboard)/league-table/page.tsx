"use client";

import { useMemo, useState } from "react";
import { Trophy, Users, CalendarDays, Target, AlertCircle } from "lucide-react";

import { useMatches, useMatchStoreReady } from "@/lib/stores/match-store";

import {
  useCompetitions,
  useCompetitionStoreReady,
} from "@/lib/stores/competition-store";

import { useClubs, useClubStoreReady } from "@/lib/stores/club-store";

import type { Club } from "@/lib/types/club";

interface Standing {
  club: Club;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function findClub(teamName: string, clubs: Club[]) {
  const normalizedTeam = normalize(teamName);

  return clubs.find(
    (club) =>
      normalize(club.name) === normalizedTeam ||
      normalize(club.shortName) === normalizedTeam,
  );
}

export default function LeagueTablePage() {
  const matches = useMatches();
  const matchesReady = useMatchStoreReady();

  const competitions = useCompetitions();
  const competitionsReady = useCompetitionStoreReady();

  const clubs = useClubs();
  const clubsReady = useClubStoreReady();

  const [selectedCompetitionId, setSelectedCompetitionId] = useState("");
  const [selectedSeasonId, setSelectedSeasonId] = useState("");

  const leagueCompetitions = useMemo(
    () =>
      competitions.filter(
        (competition) =>
          competition.type === "League" ||
          competition.format === "League" ||
          competition.format === "Round Robin",
      ),
    [competitions],
  );

  const selectedCompetition =
    leagueCompetitions.find(
      (competition) => competition.id === selectedCompetitionId,
    ) ?? leagueCompetitions[0];

  const selectedSeason =
    selectedCompetition?.seasons.find(
      (season) => season.id === selectedSeasonId,
    ) ??
    selectedCompetition?.seasons.find(
      (season) => season.id === selectedCompetition.currentSeasonId,
    ) ??
    selectedCompetition?.seasons[0];

  const participantClubs = useMemo(() => {
    if (!selectedSeason) return [];

    return selectedSeason.participatingClubIds
      .map((id) => clubs.find((club) => club.id === id))
      .filter((club): club is Club => Boolean(club));
  }, [selectedSeason, clubs]);

  const standings = useMemo(() => {
    if (!selectedCompetition || !selectedSeason) return [];

    const rows: Standing[] = participantClubs.map((club) => ({
      club,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
    }));

    const competitionNames = [
      normalize(selectedCompetition.name),
      normalize(selectedCompetition.shortName),
    ];

    const completedMatches = matches.filter((match) => {
      return (
        match.status === "Completed" &&
        competitionNames.includes(normalize(match.competition)) &&
        normalize(match.season) === normalize(selectedSeason.name) &&
        typeof match.homeScore === "number" &&
        typeof match.awayScore === "number"
      );
    });

    completedMatches.forEach((match) => {
      const homeClub = findClub(match.homeTeam, participantClubs);
      const awayClub = findClub(match.awayTeam, participantClubs);

      if (!homeClub || !awayClub || homeClub.id === awayClub.id) return;

      const homeRow = rows.find((row) => row.club.id === homeClub.id);
      const awayRow = rows.find((row) => row.club.id === awayClub.id);

      if (!homeRow || !awayRow) return;

      const homeGoals = match.homeScore!;
      const awayGoals = match.awayScore!;

      homeRow.played += 1;
      awayRow.played += 1;

      homeRow.goalsFor += homeGoals;
      homeRow.goalsAgainst += awayGoals;

      awayRow.goalsFor += awayGoals;
      awayRow.goalsAgainst += homeGoals;

      if (homeGoals > awayGoals) {
        homeRow.won += 1;
        homeRow.points += 3;
        awayRow.lost += 1;
      } else if (awayGoals > homeGoals) {
        awayRow.won += 1;
        awayRow.points += 3;
        homeRow.lost += 1;
      } else {
        homeRow.drawn += 1;
        awayRow.drawn += 1;
        homeRow.points += 1;
        awayRow.points += 1;
      }
    });

    rows.forEach((row) => {
      row.goalDifference = row.goalsFor - row.goalsAgainst;
    });

    return rows.sort(
      (a, b) =>
        b.points - a.points ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor ||
        b.won - a.won ||
        a.club.name.localeCompare(b.club.name),
    );
  }, [matches, selectedCompetition, selectedSeason, participantClubs]);

  const completedMatchCount = useMemo(() => {
    if (!selectedCompetition || !selectedSeason) return 0;

    return matches.filter((match) => {
      const names = [
        normalize(selectedCompetition.name),
        normalize(selectedCompetition.shortName),
      ];

      return (
        match.status === "Completed" &&
        names.includes(normalize(match.competition)) &&
        normalize(match.season) === normalize(selectedSeason.name) &&
        typeof match.homeScore === "number" &&
        typeof match.awayScore === "number" &&
        Boolean(findClub(match.homeTeam, participantClubs)) &&
        Boolean(findClub(match.awayTeam, participantClubs))
      );
    }).length;
  }, [matches, selectedCompetition, selectedSeason, participantClubs]);

  const totalGoals = standings.reduce((total, row) => total + row.goalsFor, 0);

  const loading = !matchesReady || !competitionsReady || !clubsReady;

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm font-medium text-slate-500">
          Loading league table...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-10">
      {/* Header */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#02167f]">
          <Trophy size={17} />
          Football Operations
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          League Table
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View automatically calculated competition standings and club
          performance.
        </p>
      </div>

      {/* Competition and season selectors */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select Competition
            </label>

            <select
              value={selectedCompetition?.id ?? ""}
              onChange={(event) => {
                const nextCompetition = leagueCompetitions.find(
                  (item) => item.id === event.target.value,
                );

                setSelectedCompetitionId(event.target.value);
                setSelectedSeasonId(
                  nextCompetition?.currentSeasonId ??
                    nextCompetition?.seasons[0]?.id ??
                    "",
                );
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10"
            >
              {leagueCompetitions.length === 0 && (
                <option value="">No league competitions available</option>
              )}

              {leagueCompetitions.map((competition) => (
                <option key={competition.id} value={competition.id}>
                  {competition.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select Season
            </label>

            <select
              value={selectedSeason?.id ?? ""}
              onChange={(event) => setSelectedSeasonId(event.target.value)}
              disabled={!selectedCompetition?.seasons.length}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10 disabled:bg-slate-50"
            >
              {!selectedCompetition?.seasons.length && (
                <option value="">No seasons available</option>
              )}

              {selectedCompetition?.seasons.map((season) => (
                <option key={season.id} value={season.id}>
                  {season.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {!selectedCompetition || !selectedSeason ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Trophy size={36} className="mx-auto text-slate-300" />
          <h2 className="mt-4 font-bold text-slate-800">
            No league competition available
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Create a league competition and add a season with participating
            clubs to generate the table.
          </p>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Participating Clubs
                </p>
                <Users size={19} className="text-[#02167f]" />
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">
                {standings.length}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Matches Played
                </p>
                <CalendarDays size={19} className="text-[#02167f]" />
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">
                {completedMatchCount}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Total Goals
                </p>
                <Target size={19} className="text-[#02167f]" />
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">
                {totalGoals}
              </p>
            </div>
          </div>

          {/* Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-slate-900">
                  {selectedCompetition.name}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedSeason.name} · {selectedSeason.status} Season
                </p>
              </div>

              <span className="w-fit rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#02167f]">
                {standings.length} Clubs
              </span>
            </div>

            {standings.length === 0 ? (
              <div className="p-10 text-center">
                <AlertCircle size={30} className="mx-auto text-slate-300" />
                <p className="mt-3 font-semibold text-slate-700">
                  No participating clubs found
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Add clubs to this season from the Competitions section.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-bold">Pos</th>
                      <th className="px-5 py-4 font-bold">Club</th>
                      <th className="px-3 py-4 text-center font-bold">P</th>
                      <th className="px-3 py-4 text-center font-bold">W</th>
                      <th className="px-3 py-4 text-center font-bold">D</th>
                      <th className="px-3 py-4 text-center font-bold">L</th>
                      <th className="px-3 py-4 text-center font-bold">GF</th>
                      <th className="px-3 py-4 text-center font-bold">GA</th>
                      <th className="px-3 py-4 text-center font-bold">GD</th>
                      <th className="px-5 py-4 text-center font-bold">Pts</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {standings.map((row, index) => (
                      <tr
                        key={row.club.id}
                        className={`transition hover:bg-slate-50 ${
                          index === 0 ? "bg-amber-50/40" : ""
                        }`}
                      >
                        <td className="px-5 py-4">
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${
                              index === 0
                                ? "bg-[#ffd014] text-[#02167f]"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {index + 1}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {row.club.crestUrl ? (
                              <img
                                src={row.club.crestUrl}
                                alt={`${row.club.name} crest`}
                                className="h-9 w-9 rounded-lg object-contain"
                              />
                            ) : (
                              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#02167f] text-[10px] font-bold text-white">
                                {row.club.shortName}
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="font-semibold text-slate-800">
                                {row.club.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                {row.club.location}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-4 text-center text-sm text-slate-600">
                          {row.played}
                        </td>
                        <td className="px-3 py-4 text-center text-sm text-slate-600">
                          {row.won}
                        </td>
                        <td className="px-3 py-4 text-center text-sm text-slate-600">
                          {row.drawn}
                        </td>
                        <td className="px-3 py-4 text-center text-sm text-slate-600">
                          {row.lost}
                        </td>
                        <td className="px-3 py-4 text-center text-sm text-slate-600">
                          {row.goalsFor}
                        </td>
                        <td className="px-3 py-4 text-center text-sm text-slate-600">
                          {row.goalsAgainst}
                        </td>
                        <td className="px-3 py-4 text-center text-sm font-semibold text-slate-700">
                          {row.goalDifference > 0
                            ? `+${row.goalDifference}`
                            : row.goalDifference}
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className="inline-flex min-w-10 items-center justify-center rounded-lg bg-[#02167f] px-3 py-2 text-sm font-bold text-white">
                            {row.points}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="border-t border-slate-200 bg-slate-50 px-5 py-3">
              <p className="text-xs text-slate-500">
                P: Played · W: Won · D: Drawn · L: Lost · GF: Goals For · GA:
                Goals Against · GD: Goal Difference · Pts: Points
              </p>
            </div>
          </section>

          <p className="text-xs text-slate-400">
            Standings are calculated from completed matches recorded in the
            Matches section. Points are awarded using the standard 3 points for
            a win and 1 point for a draw.
          </p>
        </>
      )}
    </div>
  );
}
