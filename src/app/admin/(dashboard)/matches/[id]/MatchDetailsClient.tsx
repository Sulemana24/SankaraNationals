"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Pencil,
  Trash2,
  Trophy,
  Users,
  Radio,
  Flag,
  LoaderCircle,
} from "lucide-react";

import MatchStatusBadge from "@/components/admin/matches/MatchStatusBadge";
import DeleteMatchDialog from "@/components/admin/matches/DeleteMatchDialog";

import {
  deleteMatch,
  updateMatch,
  useMatches,
  useMatchStoreReady,
} from "@/lib/stores/match-store";

import type { Match, MatchStatus } from "@/lib/types/match";

interface MatchDetailsClientProps {
  matchId: string;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10";

function formatMatchDate(date: string) {
  if (!date) return "Date not set";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function MatchDetailsClient({
  matchId,
}: MatchDetailsClientProps) {
  const router = useRouter();

  const matches = useMatches();
  const isReady = useMatchStoreReady();

  const match = matches.find((item) => item.id === matchId);

  const [showDelete, setShowDelete] = useState(false);
  const [homeScore, setHomeScore] = useState("");
  const [awayScore, setAwayScore] = useState("");
  const [minute, setMinute] = useState("");
  const [period, setPeriod] =
    useState<NonNullable<Match["currentPeriod"]>>("Second Half");

  async function saveScore() {
    if (!match) return;

    if (
      homeScore.trim() === "" ||
      awayScore.trim() === "" ||
      !Number.isInteger(Number(homeScore)) ||
      !Number.isInteger(Number(awayScore)) ||
      Number(homeScore) < 0 ||
      Number(awayScore) < 0
    ) {
      window.alert("Enter valid non-negative whole-number scores.");
      return;
    }

    const result = await updateMatch({
      ...match,
      homeScore: Number(homeScore),
      awayScore: Number(awayScore),
    });

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    window.alert("Match score updated successfully.");
  }

  async function updateStatus(status: MatchStatus) {
    if (!match) return;

    const updated: Match = {
      ...match,
      status,
      currentMinute:
        status === "Live"
          ? Number(minute || match.currentMinute || 1)
          : match.currentMinute,
      currentPeriod: status === "Live" ? period : match.currentPeriod,
    };

    if (
      status === "Live" &&
      (!Number.isInteger(updated.currentMinute) ||
        (updated.currentMinute ?? 0) < 0)
    ) {
      window.alert("Enter a valid match minute.");
      return;
    }

    if (
      status === "Completed" &&
      (updated.homeScore === undefined || updated.awayScore === undefined)
    ) {
      window.alert("Record both scores before completing the match.");
      return;
    }

    const result = await updateMatch(updated);

    if (!result.success) {
      window.alert(result.message);
      return;
    }
  }

  async function handleDelete(id: string) {
    const result = await deleteMatch(id);

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    setShowDelete(false);
    router.push("/admin/matches");
  }

  if (!isReady) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-[#02167f]" size={30} />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-slate-900">Match not found</h1>
        <p className="mt-2 text-sm text-slate-500">
          This match may have been deleted or the link may be incorrect.
        </p>
        <Link
          href="/admin/matches"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          Back to Matches
        </Link>
      </div>
    );
  }

  const events = [...(match.events ?? [])].sort(
    (a, b) =>
      a.minute +
      (a.addedTime ?? 0) / 100 -
      (b.minute + (b.addedTime ?? 0) / 100),
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/matches"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#02167f]"
          >
            <ArrowLeft size={16} />
            Back to Matches
          </Link>

          <h1 className="text-2xl font-bold text-slate-900">Match Details</h1>
          <p className="mt-1 text-sm text-slate-500">
            {match.competitionName ?? match.competition} ·{" "}
            {match.seasonName ?? match.season}
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            href={`/admin/matches/${match.id}/edit`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Pencil size={16} />
            Edit
          </Link>

          <button
            type="button"
            onClick={() => setShowDelete(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>

      {/* Match scoreboard */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-8">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {match.competitionName ?? match.competition}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {match.round || match.seasonName || match.season}
            </p>
          </div>

          <MatchStatusBadge status={match.status} />
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 py-10 sm:gap-8 sm:px-12">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#02167f] text-xl font-bold text-[#ffd014] sm:h-20 sm:w-20">
              {match.homeTeam.slice(0, 2).toUpperCase()}
            </div>
            <h2 className="mt-4 text-sm font-bold text-slate-900 sm:text-lg">
              {match.homeTeam}
            </h2>
            <p className="mt-1 text-xs text-slate-400">Home</p>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center gap-3 text-3xl font-black tabular-nums text-slate-900 sm:gap-5 sm:text-5xl">
              <span>{match.homeScore ?? "–"}</span>
              <span className="text-slate-300">:</span>
              <span>{match.awayScore ?? "–"}</span>
            </div>

            {match.status === "Live" && (
              <p className="mt-3 text-xs font-bold text-red-600">
                {match.currentMinute ?? 0}&apos; ·{" "}
                {match.currentPeriod ?? "Live"}
              </p>
            )}

            {match.homePenaltyScore !== undefined &&
              match.awayPenaltyScore !== undefined && (
                <p className="mt-2 text-xs text-slate-500">
                  Penalties: {match.homePenaltyScore} - {match.awayPenaltyScore}
                </p>
              )}
          </div>

          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-xl font-bold text-[#02167f] sm:h-20 sm:w-20">
              {match.awayTeam.slice(0, 2).toUpperCase()}
            </div>
            <h2 className="mt-4 text-sm font-bold text-slate-900 sm:text-lg">
              {match.awayTeam}
            </h2>
            <p className="mt-1 text-xs text-slate-400">Away</p>
          </div>
        </div>

        <div className="grid gap-4 border-t border-slate-100 bg-slate-50 px-5 py-5 text-sm sm:grid-cols-3 sm:px-8">
          <div className="flex items-center gap-3">
            <CalendarDays size={18} className="shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Date</p>
              <p className="font-semibold text-slate-700">
                {formatMatchDate(match.matchDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock size={18} className="shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Kickoff</p>
              <p className="font-semibold text-slate-700">
                {match.kickoffTime}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <MapPin size={18} className="shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Venue</p>
              <p className="font-semibold text-slate-700">
                {match.venue}, {match.city}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Live controls */}
      {(match.status === "Live" || match.status === "Upcoming") && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <Radio size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Match Control</h2>
              <p className="text-sm text-slate-500">
                Update the score and match progress.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {match.homeTeam} Score
              </label>
              <input
                type="number"
                min="0"
                value={homeScore === "" ? (match.homeScore ?? "") : homeScore}
                onChange={(event) => setHomeScore(event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {match.awayTeam} Score
              </label>
              <input
                type="number"
                min="0"
                value={awayScore === "" ? (match.awayScore ?? "") : awayScore}
                onChange={(event) => setAwayScore(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={saveScore}
            className="mt-4 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white hover:bg-[#03115f]"
          >
            Save Score
          </button>

          {match.status === "Upcoming" && (
            <button
              type="button"
              onClick={() => updateStatus("Live")}
              className="ml-3 mt-4 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
            >
              Start Match
            </button>
          )}

          {match.status === "Live" && (
            <>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Match Minute
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minute || match.currentMinute || ""}
                    onChange={(event) => setMinute(event.target.value)}
                    className={inputClass}
                    placeholder="e.g. 67"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Match Period
                  </label>
                  <select
                    value={period}
                    onChange={(event) =>
                      setPeriod(
                        event.target.value as NonNullable<
                          Match["currentPeriod"]
                        >,
                      )
                    }
                    className={inputClass}
                  >
                    <option value="First Half">First Half</option>
                    <option value="Half Time">Half Time</option>
                    <option value="Second Half">Second Half</option>
                    <option value="Extra Time">Extra Time</option>
                    <option value="Penalties">Penalties</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => updateStatus("Live")}
                className="mt-4 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Update Match Clock
              </button>

              <button
                type="button"
                onClick={() => updateStatus("Completed")}
                className="ml-3 mt-4 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                End Match
              </button>
            </>
          )}
        </section>
      )}

      {/* Events */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <Flag size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Match Events</h2>
            <p className="text-sm text-slate-500">
              Goals, cards and substitutions recorded for this match.
            </p>
          </div>
        </div>

        {events.length === 0 ? (
          <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            No match events have been recorded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {events.map((event) => (
              <div
                key={event.id}
                className="flex items-center gap-4 rounded-xl border border-slate-100 p-4"
              >
                <span className="w-12 shrink-0 text-sm font-bold text-[#02167f]">
                  {event.minute}&apos;
                  {event.addedTime ? `+${event.addedTime}` : ""}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-800">{event.type}</p>
                  <p className="text-sm text-slate-500">
                    {event.playerName}
                    {event.relatedPlayerName
                      ? ` · ${event.relatedPlayerName}`
                      : ""}
                  </p>
                </div>

                <span className="text-xs text-slate-400">{event.team}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Additional information */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <Trophy size={19} className="text-[#02167f]" />
            <h2 className="font-bold text-slate-900">Match Information</h2>
          </div>

          <dl className="space-y-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Season</dt>
              <dd className="text-right font-semibold text-slate-800">
                {match.seasonName ?? match.season}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Round</dt>
              <dd className="text-right font-semibold text-slate-800">
                {match.round || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Venue type</dt>
              <dd className="text-right font-semibold text-slate-800">
                {match.venueType}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Attendance</dt>
              <dd className="text-right font-semibold text-slate-800">
                {match.attendance?.toLocaleString() ?? "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Referee</dt>
              <dd className="text-right font-semibold text-slate-800">
                {match.referee || "—"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <Users size={19} className="text-[#02167f]" />
            <h2 className="font-bold text-slate-900">Assistant Referees</h2>
          </div>

          {(match.assistantReferees ?? []).length === 0 ? (
            <p className="text-sm text-slate-500">
              No assistant referees recorded.
            </p>
          ) : (
            <ul className="space-y-3">
              {match.assistantReferees?.map((name, index) => (
                <li
                  key={`${name}-${index}`}
                  className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
                >
                  {name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {match.matchReport && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="font-bold text-slate-900">Match Report</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
            {match.matchReport}
          </p>
        </section>
      )}

      <DeleteMatchDialog
        match={showDelete ? match : null}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
