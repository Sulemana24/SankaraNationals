"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Save,
  Shield,
  Trophy,
  Users,
} from "lucide-react";
import type { Match, MatchStatus, MatchVenueType } from "@/lib/types/match";
import type { Club } from "@/lib/types/club";
import { registeredClubs } from "@/lib/data/clubs";
import OpponentClubSelect from "@/components/admin/matches/OpponentClubSelect";

interface MatchFormProps {
  initialMatch?: Match;
  onSubmit: (match: Match) => void;
  submitLabel?: string;
}

type MatchFormValues = Omit<Match, "id" | "createdAt" | "updatedAt">;

const CLUB_NAME = "Sankara Nationals FC";
const SANKARA_CLUB_ID = "CLB-001";
const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const emptyForm: MatchFormValues = {
  competition: "",
  season: "2026/2027",
  round: "",
  homeTeam: CLUB_NAME,
  awayTeam: "",
  opponentLogo: "",
  matchDate: "",
  kickoffTime: "15:00",
  venue: "",
  venueType: "Home",
  city: "",
  status: "Upcoming",
  homeScore: undefined,
  awayScore: undefined,
  homePenaltyScore: undefined,
  awayPenaltyScore: undefined,
  currentMinute: undefined,
  currentPeriod: undefined,
  attendance: undefined,
  referee: "",
  assistantReferees: [],
  events: [],
  homeLineup: [],
  awayLineup: [],
  matchReport: "",
  featuredImageUrl: "",
  homeClubId: SANKARA_CLUB_ID,
  awayClubId: undefined,
};

function getInitialValues(match?: Match): MatchFormValues {
  if (!match) return emptyForm;

  return {
    ...emptyForm,
    ...match,
    assistantReferees: match.assistantReferees ?? [],
    events: match.events ?? [],
    homeLineup: match.homeLineup ?? [],
    awayLineup: match.awayLineup ?? [],
  };
}

function NumberField({
  label,
  value,
  onChange,
  placeholder = "0",
}: {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        type="number"
        min="0"
        step="1"
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(event) => {
          const raw = event.target.value;
          onChange(raw === "" ? undefined : Number(raw));
        }}
        className={inputClass}
      />
    </div>
  );
}

export default function MatchForm({
  initialMatch,
  onSubmit,
  submitLabel = "Save Match",
}: MatchFormProps) {
  const [form, setForm] = useState<MatchFormValues>(() =>
    getInitialValues(initialMatch),
  );
  const [error, setError] = useState("");

  function update<K extends keyof MatchFormValues>(
    field: K,
    value: MatchFormValues[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function updateVenueType(value: MatchVenueType) {
    setForm((previous) => {
      const opponentName =
        previous.venueType === "Away" ? previous.homeTeam : previous.awayTeam;

      const opponentClubId =
        previous.venueType === "Away"
          ? previous.homeClubId
          : previous.awayClubId;

      return {
        ...previous,
        venueType: value,
        homeTeam: value === "Away" ? opponentName : CLUB_NAME,
        awayTeam: value === "Away" ? CLUB_NAME : opponentName,
        homeClubId: value === "Away" ? opponentClubId : SANKARA_CLUB_ID,
        awayClubId: value === "Away" ? SANKARA_CLUB_ID : opponentClubId,
      };
    });
  }

  const isSankaraAway = form.venueType === "Away";

  const opponentName = isSankaraAway ? form.homeTeam : form.awayTeam;

  const opponentClubId = isSankaraAway ? form.homeClubId : form.awayClubId;

  const matchedOpponent = registeredClubs.find(
    (club) =>
      club.id === opponentClubId ||
      (!opponentClubId && club.name === opponentName),
  );

  function handleOpponentSelect(club: Club | null) {
    if (!club) return;

    setForm((previous) => ({
      ...previous,
      ...(previous.venueType === "Away"
        ? {
            homeTeam: club.name,
            homeClubId: club.id,
          }
        : {
            awayTeam: club.name,
            awayClubId: club.id,
          }),
      opponentLogo: club.crestUrl ?? "",
    }));
  }

  function handleExternalOpponentChange(name: string) {
    setForm((previous) => ({
      ...previous,
      ...(previous.venueType === "Away"
        ? {
            homeTeam: name,
            homeClubId: undefined,
          }
        : {
            awayTeam: name,
            awayClubId: undefined,
          }),
      opponentLogo: "",
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.competition.trim()) {
      setError("Please enter the competition name.");
      return;
    }

    if (!form.season.trim()) {
      setError("Please enter the season.");
      return;
    }

    if (!form.homeTeam.trim() || !form.awayTeam.trim()) {
      setError("Both home and away teams are required.");
      return;
    }

    if (form.homeTeam.trim() === form.awayTeam.trim()) {
      setError("A team cannot play against itself.");
      return;
    }

    if (!form.matchDate || !form.kickoffTime) {
      setError("Please provide the match date and kickoff time.");
      return;
    }

    if (!form.venue.trim()) {
      setError("Please enter the match venue.");
      return;
    }

    const numericFields = [
      form.homeScore,
      form.awayScore,
      form.homePenaltyScore,
      form.awayPenaltyScore,
      form.currentMinute,
      form.attendance,
    ];

    if (
      numericFields.some(
        (value) =>
          value !== undefined && (!Number.isInteger(value) || value < 0),
      )
    ) {
      setError(
        "Scores, minutes and attendance must be non-negative whole numbers.",
      );
      return;
    }

    if ((form.homeScore === undefined) !== (form.awayScore === undefined)) {
      setError("Enter both home and away scores, or leave both empty.");
      return;
    }

    if (
      form.status === "Completed" &&
      (form.homeScore === undefined || form.awayScore === undefined)
    ) {
      setError("A completed match must have a final score.");
      return;
    }

    if (
      (form.homePenaltyScore !== undefined ||
        form.awayPenaltyScore !== undefined) &&
      (form.homePenaltyScore === undefined ||
        form.awayPenaltyScore === undefined)
    ) {
      setError("Enter both penalty scores or leave both empty.");
      return;
    }

    if (
      form.homePenaltyScore !== undefined &&
      form.awayPenaltyScore !== undefined &&
      form.homePenaltyScore === form.awayPenaltyScore
    ) {
      setError("Penalty scores cannot be equal.");
      return;
    }

    if (form.status === "Live" && form.currentMinute === undefined) {
      setError("Enter the current match minute for a live match.");
      return;
    }

    const now = new Date().toISOString();

    const match: Match = {
      ...form,
      id: initialMatch?.id ?? "",
      competition: form.competition.trim(),
      season: form.season.trim(),
      round: form.round?.trim() || undefined,
      homeTeam: form.homeTeam.trim(),
      awayTeam: form.awayTeam.trim(),
      venue: form.venue.trim(),
      city: form.city?.trim() || undefined,
      referee: form.referee?.trim() || undefined,
      assistantReferees: (form.assistantReferees ?? [])
        .map((name) => name.trim())
        .filter(Boolean),
      matchReport: form.matchReport?.trim() || undefined,
      createdAt: initialMatch?.createdAt ?? now,
      updatedAt: now,
      events: form.events ?? [],
      homeLineup: form.homeLineup ?? [],
      awayLineup: form.awayLineup ?? [],
      homeClubId:
        form.homeClubId ??
        registeredClubs.find((club) => club.name === form.homeTeam)?.id,

      awayClubId:
        form.awayClubId ??
        registeredClubs.find((club) => club.name === form.awayTeam)?.id,
    };

    onSubmit(match);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-5xl space-y-6 pb-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/matches"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#02167f]"
          >
            <ArrowLeft size={16} />
            Back to Matches
          </Link>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {initialMatch ? "Edit Match" : "Schedule New Match"}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage match details, scheduling and results.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Teams */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-[#02167f]">
            <Shield size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Match Teams</h2>
            <p className="text-sm text-slate-500">
              Select the home and away teams.
            </p>
          </div>
        </div>

        <div className="mb-5">
          <label className={labelClass}>Sankara Match Venue</label>
          <div className="grid grid-cols-3 gap-2">
            {(["Home", "Away", "Neutral"] as MatchVenueType[]).map((type) => (
              <button
                type="button"
                key={type}
                onClick={() => updateVenueType(type)}
                className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                  form.venueType === type
                    ? "border-[#02167f] bg-[#02167f] text-white"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Home Team</label>

            {isSankaraAway ? (
              <OpponentClubSelect
                selectedClubId={matchedOpponent?.id}
                excludeClubId={SANKARA_CLUB_ID}
                onSelect={handleOpponentSelect}
                onExternalChange={handleExternalOpponentChange}
              />
            ) : (
              <div className="flex min-h-[48px] items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <Shield size={18} className="text-[#02167f]" />
                <span className="text-sm font-semibold text-slate-800">
                  {CLUB_NAME}
                </span>
              </div>
            )}

            {isSankaraAway && (
              <p className="mt-2 text-xs text-slate-400">
                Select the registered home club or enter an external opponent.
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>Away Team</label>

            {!isSankaraAway ? (
              <OpponentClubSelect
                selectedClubId={matchedOpponent?.id}
                excludeClubId={SANKARA_CLUB_ID}
                onSelect={handleOpponentSelect}
                onExternalChange={handleExternalOpponentChange}
              />
            ) : (
              <div className="flex min-h-[48px] items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <Shield size={18} className="text-[#02167f]" />
                <span className="text-sm font-semibold text-slate-800">
                  {CLUB_NAME}
                </span>
              </div>
            )}

            {!isSankaraAway && (
              <p className="mt-2 text-xs text-slate-400">
                Select the registered away club or enter an external opponent.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Competition */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <Trophy size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Competition Details</h2>
            <p className="text-sm text-slate-500">
              Specify the competition and season.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <label className={labelClass}>Competition *</label>
            <input
              required
              value={form.competition}
              onChange={(event) => update("competition", event.target.value)}
              className={inputClass}
              placeholder="e.g. Division One"
            />
          </div>

          <div>
            <label className={labelClass}>Season *</label>
            <input
              required
              value={form.season}
              onChange={(event) => update("season", event.target.value)}
              className={inputClass}
              placeholder="2026/2027"
            />
          </div>

          <div>
            <label className={labelClass}>Round / Matchday</label>
            <input
              value={form.round ?? ""}
              onChange={(event) => update("round", event.target.value)}
              className={inputClass}
              placeholder="e.g. Matchday 5"
            />
          </div>
        </div>
      </section>

      {/* Schedule */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-[#02167f]">
            <CalendarDays size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Date & Venue</h2>
            <p className="text-sm text-slate-500">
              Set the match schedule and location.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Match Date *</label>
            <input
              required
              type="date"
              value={form.matchDate}
              onChange={(event) => update("matchDate", event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Kickoff Time *</label>
            <div className="relative">
              <Clock
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                required
                type="time"
                value={form.kickoffTime}
                onChange={(event) => update("kickoffTime", event.target.value)}
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Venue / Stadium *</label>
            <div className="relative">
              <MapPin
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                required
                value={form.venue}
                onChange={(event) => update("venue", event.target.value)}
                className={`${inputClass} pl-11`}
                placeholder="Stadium name"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>City / Location</label>
            <input
              value={form.city ?? ""}
              onChange={(event) => update("city", event.target.value)}
              className={inputClass}
              placeholder="e.g. Yendi"
            />
          </div>
        </div>
      </section>

      {/* Match status and score */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6">
          <h2 className="font-bold text-slate-900">Match Status & Score</h2>
          <p className="mt-1 text-sm text-slate-500">
            Update the match status and record the result.
          </p>
        </div>

        <div className="mb-5">
          <label className={labelClass}>Match Status</label>
          <select
            value={form.status}
            onChange={(event) =>
              update("status", event.target.value as MatchStatus)
            }
            className={inputClass}
          >
            <option value="Upcoming">Upcoming</option>
            <option value="Live">Live</option>
            <option value="Completed">Completed</option>
            <option value="Postponed">Postponed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <NumberField
            label="Home Score"
            value={form.homeScore}
            onChange={(value) => update("homeScore", value)}
          />
          <NumberField
            label="Away Score"
            value={form.awayScore}
            onChange={(value) => update("awayScore", value)}
          />
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <NumberField
            label="Home Penalty Score"
            value={form.homePenaltyScore}
            onChange={(value) => update("homePenaltyScore", value)}
          />
          <NumberField
            label="Away Penalty Score"
            value={form.awayPenaltyScore}
            onChange={(value) => update("awayPenaltyScore", value)}
          />
        </div>

        {form.status === "Live" && (
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <NumberField
              label="Current Match Minute"
              value={form.currentMinute}
              onChange={(value) => update("currentMinute", value)}
            />

            <div>
              <label className={labelClass}>Current Period</label>
              <select
                value={form.currentPeriod ?? "Second Half"}
                onChange={(event) =>
                  update(
                    "currentPeriod",
                    event.target.value as Match["currentPeriod"],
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
        )}

        <p className="mt-4 text-xs text-slate-400">
          A completed match requires both full-time scores.
        </p>
      </section>

      {/* Officials and attendance */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <Users size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Officials & Attendance</h2>
            <p className="text-sm text-slate-500">
              Record match officials and attendance.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Main Referee</label>
            <input
              value={form.referee ?? ""}
              onChange={(event) => update("referee", event.target.value)}
              className={inputClass}
              placeholder="Referee name"
            />
          </div>

          <NumberField
            label="Attendance"
            value={form.attendance}
            onChange={(value) => update("attendance", value)}
          />

          <div className="md:col-span-2">
            <label className={labelClass}>Assistant Referees</label>
            <textarea
              rows={3}
              value={(form.assistantReferees ?? []).join("\n")}
              onChange={(event) =>
                update("assistantReferees", event.target.value.split("\n"))
              }
              className={inputClass}
              placeholder={"Enter one referee per line"}
            />
          </div>
        </div>
      </section>

      {/* Match report */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-bold text-slate-900">Match Report</h2>
        <p className="mb-4 mt-1 text-sm text-slate-500">
          Add a summary of the match. You can update this after the game.
        </p>

        <textarea
          rows={5}
          value={form.matchReport ?? ""}
          onChange={(event) => update("matchReport", event.target.value)}
          className={inputClass}
          placeholder="Write the match report..."
        />
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <Link
          href="/admin/matches"
          className="rounded-xl border border-slate-200 px-6 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Cancel
        </Link>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#03115f]"
        >
          <Save size={17} />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
