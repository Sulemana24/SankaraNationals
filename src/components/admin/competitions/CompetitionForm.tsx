"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Loader2,
  Shield,
  Trophy,
  Users,
} from "lucide-react";

import type {
  Competition,
  CompetitionFormat,
  CompetitionStatus,
  CompetitionType,
} from "@/lib/types/competition";

import { useClubs, useClubStoreReady } from "@/lib/stores/club-store";

interface CompetitionFormProps {
  initialCompetition?: Competition;
  onSubmit: (competition: Competition) => Promise<void> | void;
  submitLabel?: string;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const currentDate = new Date().toISOString().slice(0, 10);

const emptyCompetition: Omit<Competition, "id" | "createdAt" | "updatedAt"> = {
  name: "",
  shortName: "",
  type: "League",
  format: "League",
  organizer: "",
  region: "Northern Region",
  country: "Ghana",
  isActive: true,
  description: "",
  status: "Upcoming",
  seasons: [
    {
      id: "",
      name: "2026/2027",
      startDate: currentDate,
      endDate: "",
      status: "Upcoming",
      participatingClubIds: ["CLB-001"],
    },
  ],
  currentSeasonId: "",
};

function createSeasonId() {
  return `SEASON-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function getInitialValues(competition?: Competition) {
  if (!competition) return emptyCompetition;

  return {
    ...emptyCompetition,
    ...competition,
    seasons: competition.seasons.map((season) => ({
      ...season,
      participatingClubIds: [...season.participatingClubIds],
    })),
  };
}

export default function CompetitionForm({
  initialCompetition,
  onSubmit,
  submitLabel = "Save Competition",
}: CompetitionFormProps) {
  const clubs = useClubs();
  const clubsReady = useClubStoreReady();
  const [form, setForm] = useState(() => getInitialValues(initialCompetition));
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentSeason =
    form.seasons.find((season) => season.id === form.currentSeasonId) ??
    form.seasons[0];

  const selectedClubIds =
    currentSeason?.participatingClubIds.filter((id) =>
      clubs.some((club) => club.id === id),
    ) ?? [];

  const allClubsSelected =
    clubs.length > 0 && selectedClubIds.length === clubs.length;

  function update<K extends keyof typeof form>(
    field: K,
    value: (typeof form)[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function toggleClub(clubId: string) {
    if (!currentSeason) return;

    const updatedClubIds = currentSeason.participatingClubIds.includes(clubId)
      ? currentSeason.participatingClubIds.filter((id) => id !== clubId)
      : [...currentSeason.participatingClubIds, clubId];

    setForm((previous) => ({
      ...previous,
      seasons: previous.seasons.map((season) =>
        season.id === currentSeason.id
          ? {
              ...season,
              participatingClubIds: updatedClubIds,
            }
          : season,
      ),
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");

    if (!form.name.trim()) {
      setError("Please enter the competition name.");
      return;
    }

    if (!form.shortName.trim()) {
      setError("Please enter a short name.");
      return;
    }

    if (!form.organizer.trim()) {
      setError("Please enter the competition organizer.");
      return;
    }

    if (!form.region.trim()) {
      setError("Please enter the competition region.");
      return;
    }

    if (!currentSeason?.name.trim()) {
      setError("Please enter the season name.");
      return;
    }

    if (!currentSeason.startDate || !currentSeason.endDate) {
      setError("Please provide the season start and end dates.");
      return;
    }

    if (currentSeason.endDate < currentSeason.startDate) {
      setError("The season end date cannot be before its start date.");
      return;
    }

    const validSelectedClubIds = currentSeason.participatingClubIds.filter(
      (id) => clubs.some((club) => club.id === id),
    );

    if (validSelectedClubIds.length < 2) {
      setError("Select at least two registered clubs.");
      return;
    }

    const now = new Date().toISOString();
    const seasonId = currentSeason.id || createSeasonId();

    const seasons = form.seasons.map((season) =>
      season.id === currentSeason.id
        ? {
            ...season,
            id: seasonId,
            name: season.name.trim(),
            participatingClubIds: [
              ...new Set(
                season.participatingClubIds.filter((id) =>
                  clubs.some((club) => club.id === id),
                ),
              ),
            ],
          }
        : season,
    );

    const competition: Competition = {
      ...form,
      id: initialCompetition?.id ?? "",
      name: form.name.trim(),
      shortName: form.shortName.trim().toUpperCase(),
      organizer: form.organizer.trim(),
      region: form.region.trim(),
      description: form.description?.trim() || undefined,
      seasons,
      currentSeasonId: form.currentSeasonId || seasonId,
      createdAt: initialCompetition?.createdAt ?? now,
      updatedAt: now,
    };

    setIsSubmitting(true);
    try {
      await onSubmit(competition);
    } finally {
      // Keep spinning if navigation happens; if onSubmit throws or returns
      // without navigating, make sure the button becomes usable again.
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-5xl space-y-6 pb-10"
    >
      <div>
        <Link
          href="/admin/competitions"
          aria-disabled={isSubmitting}
          tabIndex={isSubmitting ? -1 : undefined}
          className={`mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#02167f] ${
            isSubmitting ? "pointer-events-none opacity-50" : ""
          }`}
        >
          <ArrowLeft size={16} />
          Back to Competitions
        </Link>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {initialCompetition ? "Edit Competition" : "Create Competition"}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage competition information, format, season and participating
          clubs.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Basic information */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-[#02167f]">
            <Trophy size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">
              Competition Information
            </h2>
            <p className="text-sm text-slate-500">
              Enter the competition identity and organization details.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Competition Name *</label>
            <input
              required
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              className={inputClass}
              placeholder="e.g. Northern Regional Division"
            />
          </div>

          <div>
            <label className={labelClass}>Short Name *</label>
            <input
              required
              value={form.shortName}
              onChange={(event) => update("shortName", event.target.value)}
              className={inputClass}
              placeholder="e.g. NRD"
              maxLength={12}
            />
          </div>

          <div>
            <label className={labelClass}>Competition Type *</label>
            <select
              value={form.type}
              onChange={(event) =>
                update("type", event.target.value as CompetitionType)
              }
              className={inputClass}
            >
              <option value="League">League</option>
              <option value="Cup">Cup</option>
              <option value="Tournament">Tournament</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Competition Format *</label>
            <select
              value={form.format}
              onChange={(event) =>
                update("format", event.target.value as CompetitionFormat)
              }
              className={inputClass}
            >
              <option value="League">League</option>
              <option value="Round Robin">Round Robin</option>
              <option value="Knockout">Knockout</option>
              <option value="Group Stage & Knockout">
                Group Stage & Knockout
              </option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Organizer *</label>
            <input
              required
              value={form.organizer}
              onChange={(event) => update("organizer", event.target.value)}
              className={inputClass}
              placeholder="Competition organizer"
            />
          </div>

          <div>
            <label className={labelClass}>Region *</label>
            <input
              required
              value={form.region}
              onChange={(event) => update("region", event.target.value)}
              className={inputClass}
              placeholder="e.g. Northern Region"
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Competition Status</label>
            <select
              value={form.status}
              onChange={(event) =>
                update("status", event.target.value as CompetitionStatus)
              }
              className={inputClass}
            >
              <option value="Upcoming">Upcoming</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Completed">Completed</option>
              <option value="Archived">Archived</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Description</label>
            <textarea
              rows={4}
              value={form.description ?? ""}
              onChange={(event) => update("description", event.target.value)}
              className={inputClass}
              placeholder="Describe the competition..."
            />
          </div>
        </div>
      </section>

      {/* Season */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <CalendarDays size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Season Details</h2>
            <p className="text-sm text-slate-500">
              Set the dates and name of the competition season.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Season Name *</label>
            <input
              required
              value={currentSeason?.name ?? ""}
              onChange={(event) => {
                if (!currentSeason) return;

                setForm((previous) => ({
                  ...previous,
                  seasons: previous.seasons.map((season) =>
                    season.id === currentSeason.id
                      ? { ...season, name: event.target.value }
                      : season,
                  ),
                }));
              }}
              className={inputClass}
              placeholder="e.g. 2026/2027"
            />
          </div>

          <div>
            <label className={labelClass}>Season Status</label>
            <select
              value={currentSeason?.status ?? "Upcoming"}
              onChange={(event) => {
                if (!currentSeason) return;

                setForm((previous) => ({
                  ...previous,
                  seasons: previous.seasons.map((season) =>
                    season.id === currentSeason.id
                      ? {
                          ...season,
                          status: event.target.value as
                            | "Upcoming"
                            | "Active"
                            | "Completed",
                        }
                      : season,
                  ),
                }));
              }}
              className={inputClass}
            >
              <option value="Upcoming">Upcoming</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Start Date *</label>
            <input
              required
              type="date"
              value={currentSeason?.startDate ?? ""}
              onChange={(event) => {
                if (!currentSeason) return;

                setForm((previous) => ({
                  ...previous,
                  seasons: previous.seasons.map((season) =>
                    season.id === currentSeason.id
                      ? { ...season, startDate: event.target.value }
                      : season,
                  ),
                }));
              }}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>End Date *</label>
            <input
              required
              type="date"
              value={currentSeason?.endDate ?? ""}
              onChange={(event) => {
                if (!currentSeason) return;

                setForm((previous) => ({
                  ...previous,
                  seasons: previous.seasons.map((season) =>
                    season.id === currentSeason.id
                      ? { ...season, endDate: event.target.value }
                      : season,
                  ),
                }));
              }}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Participating clubs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <Users size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Participating Clubs</h2>
            <p className="text-sm text-slate-500">
              Select the clubs participating in this season.
            </p>
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            {currentSeason?.participatingClubIds.filter((id) =>
              clubs.some((club) => club.id === id),
            ).length ?? 0}{" "}
            clubs selected
          </p>

          <button
            type="button"
            disabled={!clubsReady || clubs.length === 0}
            onClick={() => {
              if (!currentSeason) return;

              const updatedClubIds = allClubsSelected
                ? []
                : clubs.map((club) => club.id);

              setForm((previous) => ({
                ...previous,
                seasons: previous.seasons.map((season) =>
                  season.id === currentSeason.id
                    ? {
                        ...season,
                        participatingClubIds: updatedClubIds,
                      }
                    : season,
                ),
              }));
            }}
            className="text-sm font-semibold text-[#02167f] hover:underline disabled:cursor-not-allowed disabled:opacity-40"
          >
            {allClubsSelected ? "Unselect all" : "Select all"}
          </button>
        </div>

        {!clubsReady ? (
          <div className="rounded-xl bg-slate-50 p-6 text-center">
            <p className="text-sm text-slate-500">
              Loading registered clubs...
            </p>
          </div>
        ) : clubs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <Users size={28} className="mx-auto text-slate-400" />
            <p className="mt-3 font-semibold text-slate-700">
              No registered clubs available
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Register clubs in Club Management before adding participants.
            </p>
            <Link
              href="/admin/clubs/new"
              className="mt-4 inline-flex items-center rounded-lg bg-[#02167f] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-900"
            >
              Register a Club
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {clubs.map((club) => {
              const selected =
                currentSeason?.participatingClubIds.includes(club.id) ?? false;

              return (
                <label
                  key={club.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    selected
                      ? "border-[#02167f] bg-blue-50/50"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleClub(club.id)}
                    className="h-4 w-4 accent-[#02167f]"
                  />

                  {club.crestUrl ? (
                    <img
                      src={club.crestUrl}
                      alt={`${club.name} crest`}
                      className="h-10 w-10 rounded-lg object-contain"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#02167f] text-xs font-bold text-white">
                      {club.shortName}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {club.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {club.location}, {club.region}
                    </p>
                  </div>

                  {selected && (
                    <Shield size={16} className="shrink-0 text-[#02167f]" />
                  )}
                </label>
              );
            })}
          </div>
        )}
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <Link
          href="/admin/competitions"
          aria-disabled={isSubmitting}
          tabIndex={isSubmitting ? -1 : undefined}
          className={`rounded-xl border border-slate-200 px-6 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50 ${
            isSubmitting ? "pointer-events-none opacity-50" : ""
          }`}
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#03115f] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Trophy size={17} />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
