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
import type {
  Competition,
  CompetitionFormat,
  CompetitionType,
} from "@/lib/types/competition";

import {
  useCompetitions,
  useCompetitionStoreReady,
  addCompetition,
} from "@/lib/stores/competition-store";

import OpponentClubSelect from "@/components/admin/matches/OpponentClubSelect";
import { useClubs, useClubStoreReady } from "@/lib/stores/club-store";

interface MatchFormProps {
  initialMatch?: Match;
  onSubmit: (match: Match) => void | Promise<void>;
  submitLabel?: string;
}

type MatchFormValues = Omit<Match, "id" | "createdAt" | "updatedAt">;

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const emptyForm: MatchFormValues = {
  competition: "",
  season: "2026/2027",
  round: "",
  homeTeam: "",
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
  homeClubId: undefined,
  awayClubId: undefined,
};

function getInitialValues(match?: Match, sankaraClub?: Club): MatchFormValues {
  if (!match) {
    const values = { ...emptyForm };

    if (sankaraClub) {
      if (values.venueType === "Away") {
        values.awayTeam = sankaraClub.name;
        values.awayClubId = sankaraClub.id;
      } else {
        values.homeTeam = sankaraClub.name;
        values.homeClubId = sankaraClub.id;
      }
    }

    return values;
  }

  const values: MatchFormValues = {
    ...emptyForm,
    ...match,
    assistantReferees: match.assistantReferees ?? [],
    events: match.events ?? [],
    homeLineup: match.homeLineup ?? [],
    awayLineup: match.awayLineup ?? [],
  };

  if (sankaraClub) {
    const homeIsSankara =
      match.homeClubId === sankaraClub.id ||
      match.homeTeam.trim().toLowerCase() ===
        sankaraClub.name.trim().toLowerCase();

    const awayIsSankara =
      match.awayClubId === sankaraClub.id ||
      match.awayTeam.trim().toLowerCase() ===
        sankaraClub.name.trim().toLowerCase();

    if (homeIsSankara) {
      values.homeTeam = sankaraClub.name;
      values.homeClubId = sankaraClub.id;
    }

    if (awayIsSankara) {
      values.awayTeam = sankaraClub.name;
      values.awayClubId = sankaraClub.id;
    }
  }

  return values;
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

function MatchFormContent({
  initialMatch,
  onSubmit,
  submitLabel = "Save Match",
}: MatchFormProps) {
  const clubs = useClubs();
  const clubsReady = useClubStoreReady();
  const sankaraClub = clubs.find((club) => club.isOurClub);

  const competitions = useCompetitions();
  const competitionsReady = useCompetitionStoreReady();

  const [form, setForm] = useState<MatchFormValues>(() =>
    getInitialValues(initialMatch, sankaraClub),
  );

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [showCompetitionModal, setShowCompetitionModal] = useState(false);
  const [creatingCompetition, setCreatingCompetition] = useState(false);
  const [competitionError, setCompetitionError] = useState("");
  const [newCompetition, setNewCompetition] = useState({
    name: "",
    shortName: "",
    type: "League" as CompetitionType,
    format: "League" as CompetitionFormat,
    organizer: "",
    region: "",
    country: "Ghana",
    seasonName: "2026/2027",
    startDate: "",
    endDate: "",
  });

  // ---- Derived defaults (no setState in effect) -------------------------
  const effectiveCompetitionId = (() => {
    if (form.competition) return form.competition;
    if (!competitionsReady) return "";
    if (
      initialMatch?.competition &&
      competitions.some((c) => c.id === initialMatch.competition)
    ) {
      return initialMatch.competition;
    }
    return competitions[0]?.id ?? "";
  })();

  const effectiveCompetition = competitions.find(
    (c) => c.id === effectiveCompetitionId,
  );

  const effectiveSeasonId = (() => {
    if (form.season) {
      if (effectiveCompetition?.seasons.some((s) => s.id === form.season)) {
        return form.season;
      }
    }
    if (!effectiveCompetition) return "";
    if (
      initialMatch?.season &&
      effectiveCompetition.seasons.some((s) => s.id === initialMatch.season)
    ) {
      return initialMatch.season;
    }
    return (
      effectiveCompetition.seasons.find((s) => s.isCurrent)?.id ??
      effectiveCompetition.seasons[0]?.id ??
      ""
    );
  })();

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
    if (!sankaraClub) {
      setError("Sankara Nationals could not be loaded from the database.");
      return;
    }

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
        homeTeam: value === "Away" ? opponentName : sankaraClub.name,
        awayTeam: value === "Away" ? sankaraClub.name : opponentName,
        homeClubId: value === "Away" ? opponentClubId : sankaraClub.id,
        awayClubId: value === "Away" ? sankaraClub.id : opponentClubId,
      };
    });
  }

  const isSankaraAway = form.venueType === "Away";
  const opponentClubId = isSankaraAway ? form.homeClubId : form.awayClubId;
  const matchedOpponent = clubs.find((club) => club.id === opponentClubId);

  function handleOpponentSelect(club: Club | null) {
    if (!club) return;

    setForm((previous) => ({
      ...previous,
      ...(previous.venueType === "Away"
        ? { homeTeam: club.name, homeClubId: club.id }
        : { awayTeam: club.name, awayClubId: club.id }),
      opponentLogo: club.crestUrl ?? "",
    }));
  }

  function handleExternalOpponentChange(name: string) {
    setForm((previous) => ({
      ...previous,
      ...(previous.venueType === "Away"
        ? { homeTeam: name, homeClubId: undefined }
        : { awayTeam: name, awayClubId: undefined }),
      opponentLogo: "",
    }));
  }

  function handleCompetitionChange(competitionId: string) {
    const selectedCompetition = competitions.find(
      (competition) => competition.id === competitionId,
    );

    const selectedSeason = selectedCompetition
      ? (selectedCompetition.seasons.find((season) => season.isCurrent) ??
        selectedCompetition.seasons[0])
      : undefined;

    setForm((previous) => ({
      ...previous,
      competition: competitionId,
      season: selectedSeason?.id ?? "",
    }));
  }

  async function handleCreateCompetition(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setCompetitionError("");

    if (creatingCompetition) return;

    if (!newCompetition.name.trim()) {
      setCompetitionError("Enter the competition name.");
      return;
    }

    if (!newCompetition.seasonName.trim()) {
      setCompetitionError("Enter the season name.");
      return;
    }

    if (!newCompetition.startDate || !newCompetition.endDate) {
      setCompetitionError("Enter the season start and end dates.");
      return;
    }

    if (newCompetition.endDate < newCompetition.startDate) {
      setCompetitionError("Season end date cannot be before its start date.");
      return;
    }

    const now = new Date().toISOString();

    const competition: Competition = {
      id: crypto.randomUUID(),
      name: newCompetition.name.trim(),
      shortName:
        newCompetition.shortName.trim() ||
        newCompetition.name.trim().slice(0, 10).toUpperCase(),
      type: newCompetition.type,
      format: newCompetition.format,
      organizer: newCompetition.organizer.trim(),
      region: newCompetition.region.trim(),
      country: newCompetition.country.trim() || "Ghana",
      isActive: true,
      status: "Upcoming",
      seasons: [
        {
          id: crypto.randomUUID(),
          name: newCompetition.seasonName.trim(),
          startDate: newCompetition.startDate,
          endDate: newCompetition.endDate,
          status: "Upcoming",
          isCurrent: true,
          participatingClubIds: sankaraClub ? [sankaraClub.id] : [],
          createdAt: now,
          updatedAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    setCreatingCompetition(true);

    try {
      const result = await addCompetition(competition);

      if (!result.success || !result.competition) {
        setCompetitionError(result.message || "Could not create competition.");
        return;
      }

      const savedCompetition = result.competition;

      const savedSeason =
        savedCompetition.seasons.find((season) => season.isCurrent) ??
        savedCompetition.seasons[0];

      if (!savedSeason) {
        setCompetitionError(
          "Competition was created, but no season was returned. Please check the competition.",
        );
        return;
      }

      setForm((previous) => ({
        ...previous,
        competition: savedCompetition.id,
        season: savedSeason.id,
      }));

      setShowCompetitionModal(false);

      setNewCompetition({
        name: "",
        shortName: "",
        type: "League",
        format: "League",
        organizer: "",
        region: "",
        country: "Ghana",
        seasonName: "2026/2027",
        startDate: "",
        endDate: "",
      });
    } catch (error) {
      console.error("Failed to create competition:", error);
      setCompetitionError(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred.",
      );
    } finally {
      setCreatingCompetition(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (submitting) return;

    if (!clubsReady || !sankaraClub) {
      setError(
        "Sankara Nationals has not loaded from the database. Please try again.",
      );
      return;
    }

    const selectedCompetition = competitions.find(
      (competition) => competition.id === effectiveCompetitionId,
    );

    if (!selectedCompetition) {
      setError("Please select a registered competition.");
      return;
    }

    const selectedSeason = selectedCompetition.seasons.find(
      (season) => season.id === effectiveSeasonId,
    );

    if (!selectedSeason) {
      setError("Please select a valid season for this competition.");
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

    if (!form.homeClubId || !form.awayClubId) {
      setError(
        "Both teams must be registered clubs before this fixture can be saved.",
      );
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
      competition: effectiveCompetitionId,
      season: effectiveSeasonId,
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
      homeClubId: form.homeClubId,
      awayClubId: form.awayClubId,
    };

    try {
      setSubmitting(true);
      await onSubmit(match);
    } catch (error) {
      console.error("Failed to save fixture:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Failed to save fixture. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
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
                  excludeClubId={sankaraClub?.id}
                  onSelect={handleOpponentSelect}
                  onExternalChange={handleExternalOpponentChange}
                />
              ) : (
                <div className="flex min-h-[48px] items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <Shield size={18} className="text-[#02167f]" />
                  <span className="text-sm font-semibold text-slate-800">
                    {sankaraClub?.name ?? "Loading Sankara Nationals..."}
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
                  excludeClubId={sankaraClub?.id}
                  onSelect={handleOpponentSelect}
                  onExternalChange={handleExternalOpponentChange}
                />
              ) : (
                <div className="flex min-h-[48px] items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <Shield size={18} className="text-[#02167f]" />
                  <span className="text-sm font-semibold text-slate-800">
                    {sankaraClub?.name ?? "Loading Sankara Nationals..."}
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
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Trophy size={20} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Competition Details
                </h2>
                <p className="text-sm text-slate-500">
                  Select the registered competition and season.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCompetitionError("");
                setShowCompetitionModal(true);
              }}
              className="rounded-xl bg-[#02167f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#03115f]"
            >
              + Add New Competition
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <label className={labelClass}>Competition *</label>

              <select
                required
                disabled={!competitionsReady}
                value={effectiveCompetitionId}
                onChange={(event) =>
                  handleCompetitionChange(event.target.value)
                }
                className={inputClass}
              >
                <option value="">
                  {competitionsReady
                    ? "Select competition"
                    : "Loading competitions..."}
                </option>

                {competitions.map((competition) => (
                  <option key={competition.id} value={competition.id}>
                    {competition.name}
                  </option>
                ))}
              </select>

              {competitionsReady && competitions.length === 0 && (
                <p className="mt-2 text-xs text-amber-600">
                  No competitions registered. Add one to continue.
                </p>
              )}
            </div>

            <div>
              <label className={labelClass}>Season *</label>

              <select
                required
                disabled={!effectiveCompetitionId}
                value={effectiveSeasonId}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    season: event.target.value,
                  }))
                }
                className={inputClass}
              >
                <option value="">Select season</option>

                {effectiveCompetition?.seasons.map((season) => (
                  <option key={season.id} value={season.id}>
                    {season.name}
                    {season.isCurrent ? " (Current)" : ""}
                  </option>
                ))}
              </select>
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
                  onChange={(event) =>
                    update("kickoffTime", event.target.value)
                  }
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
              <h2 className="font-bold text-slate-900">
                Officials & Attendance
              </h2>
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
            disabled={!clubsReady || !sankaraClub || submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#03115f] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={17} />
            {submitting ? "Saving..." : submitLabel}
          </button>
        </div>
      </form>

      {/* Add Competition Modal — sibling of <form>, NOT nested inside it */}
      {showCompetitionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Add New Competition
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Register a competition and its first season.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCompetitionModal(false)}
                className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {competitionError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {competitionError}
              </div>
            )}

            <form onSubmit={handleCreateCompetition} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Competition Name *</label>
                  <input
                    required
                    value={newCompetition.name}
                    onChange={(event) =>
                      setNewCompetition((previous) => ({
                        ...previous,
                        name: event.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="e.g. Division One League"
                  />
                </div>

                <div>
                  <label className={labelClass}>Short Name</label>
                  <input
                    value={newCompetition.shortName}
                    onChange={(event) =>
                      setNewCompetition((previous) => ({
                        ...previous,
                        shortName: event.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="e.g. DOL"
                  />
                </div>

                <div>
                  <label className={labelClass}>Competition Type *</label>
                  <select
                    value={newCompetition.type}
                    onChange={(event) =>
                      setNewCompetition((previous) => ({
                        ...previous,
                        type: event.target.value as CompetitionType,
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="League">League</option>
                    <option value="Cup">Cup</option>
                    <option value="International">International</option>
                    <option value="Friendly">Friendly</option>
                    <option value="Tournament">Tournament</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Competition Format *</label>
                  <select
                    value={newCompetition.format}
                    onChange={(event) =>
                      setNewCompetition((previous) => ({
                        ...previous,
                        format: event.target.value as CompetitionFormat,
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="League">League</option>
                    <option value="Knockout">Knockout</option>
                    <option value="Group Stage & Knockout">
                      Group Stage & Knockout
                    </option>
                    <option value="Round Robin">Round Robin</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Organizer</label>
                  <input
                    value={newCompetition.organizer}
                    onChange={(event) =>
                      setNewCompetition((previous) => ({
                        ...previous,
                        organizer: event.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="e.g. GFA"
                  />
                </div>

                <div>
                  <label className={labelClass}>Region</label>
                  <input
                    value={newCompetition.region}
                    onChange={(event) =>
                      setNewCompetition((previous) => ({
                        ...previous,
                        region: event.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="e.g. Northern Region"
                  />
                </div>

                <div>
                  <label className={labelClass}>Country</label>
                  <input
                    value={newCompetition.country}
                    onChange={(event) =>
                      setNewCompetition((previous) => ({
                        ...previous,
                        country: event.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="Ghana"
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 pt-5">
                <h3 className="mb-4 font-bold text-slate-900">First Season</h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Season Name *</label>
                    <input
                      required
                      value={newCompetition.seasonName}
                      onChange={(event) =>
                        setNewCompetition((previous) => ({
                          ...previous,
                          seasonName: event.target.value,
                        }))
                      }
                      className={inputClass}
                      placeholder="2026/2027"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Start Date *</label>
                    <input
                      required
                      type="date"
                      value={newCompetition.startDate}
                      onChange={(event) =>
                        setNewCompetition((previous) => ({
                          ...previous,
                          startDate: event.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>End Date *</label>
                    <input
                      required
                      type="date"
                      min={newCompetition.startDate || undefined}
                      value={newCompetition.endDate}
                      onChange={(event) =>
                        setNewCompetition((previous) => ({
                          ...previous,
                          endDate: event.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={creatingCompetition}
                  onClick={() => setShowCompetitionModal(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creatingCompetition}
                  className="rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white hover:bg-[#03115f] disabled:opacity-50"
                >
                  {creatingCompetition
                    ? "Creating Competition..."
                    : "Create Competition"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default function MatchForm(props: MatchFormProps) {
  const clubs = useClubs();
  const clubsReady = useClubStoreReady();

  const sankaraClub = clubs.find((club) => club.isOurClub);

  if (!clubsReady) {
    return (
      <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-600">
          Loading registered clubs...
        </p>
      </div>
    );
  }

  if (!sankaraClub) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-5xl rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
      >
        Sankara Nationals could not be found in the registered clubs database.
        Please check that the club is marked as our club.
      </div>
    );
  }

  return (
    <MatchFormContent
      key={`${props.initialMatch?.id ?? "new"}-${sankaraClub.id}`}
      {...props}
    />
  );
}
