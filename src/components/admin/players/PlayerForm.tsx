"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ImagePlus,
  Plus,
  Save,
  Trash2,
  UserRound,
} from "lucide-react";

import type {
  Player,
  PlayerSeasonStats,
  PlayerStatus,
  PlayerAvailability,
} from "@/lib/types/player";

type PlayerFormValues = Omit<Player, "id">;

interface PlayerFormProps {
  initialPlayer?: Player;
  onSubmit: (player: Player) => Promise<void> | void;
  submitLabel?: string;
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10";

const labelClass = "text-sm font-semibold text-slate-700";

const sectionClass = "rounded-2xl border border-slate-200 bg-white p-5 sm:p-7";

function createEmptyForm(): PlayerFormValues {
  return {
    firstName: "",
    lastName: "",
    squadNumber: 1,
    position: "Forward",
    nationality: "",
    dateOfBirth: "",
    preferredFoot: "Right",
    appearances: 0,
    goals: 0,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    minutesPlayed: 0,
    status: "Active",
    availability: "Available",
    availabilityNotes: "",
    expectedReturnDate: "",
    joinedDate: "",
    photoUrl: "",
    height: "",
    weight: "",
    bio: "",
    contractStart: "",
    contractEnd: "",
    medicalNotes: "",
    contractStatus: "No Contract",
    registrationStatus: "Pending",
    previousClubs: [],
    seasonStats: [],
  };
}

function getAvailabilityFromStatus(status: PlayerStatus): PlayerAvailability {
  if (status === "Injured") return "Injured";
  if (status === "Suspended") return "Suspended";

  if (status === "Transferred" || status === "Loaned") {
    return "Unavailable";
  }

  return "Available";
}

export default function PlayerForm({
  initialPlayer,
  onSubmit,
  submitLabel = "Save Player",
}: PlayerFormProps) {
  const [form, setForm] = useState<PlayerFormValues>(() => {
    if (!initialPlayer) return createEmptyForm();

    const { id: _id, ...playerData } = initialPlayer;

    return {
      ...createEmptyForm(),
      ...playerData,
      previousClubs: playerData.previousClubs ?? [],
      seasonStats: playerData.seasonStats ?? [],
    };
  });

  const [previousClubsText, setPreviousClubsText] = useState(
    initialPlayer?.previousClubs?.join("\n") ?? "",
  );

  const [photoError, setPhotoError] = useState("");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  function update<K extends keyof PlayerFormValues>(
    field: K,
    value: PlayerFormValues[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateStatus(status: PlayerStatus) {
    setForm((current) => ({
      ...current,
      status,
      availability: getAvailabilityFromStatus(status),
    }));
  }

  function updateAvailability(availability: PlayerAvailability) {
    setForm((current) => ({
      ...current,
      availability,
    }));
  }

  function updateSeasonStat(
    id: string,
    field: keyof Omit<PlayerSeasonStats, "id">,
    value: string | number,
  ) {
    setForm((current) => ({
      ...current,
      seasonStats: (current.seasonStats ?? []).map((stat) =>
        stat.id === id ? { ...stat, [field]: value } : stat,
      ),
    }));
  }

  function addSeason() {
    const newSeason: PlayerSeasonStats = {
      id: `season-${Date.now()}`,
      season: "",
      appearances: 0,
      goals: 0,
      assists: 0,
      yellowCards: 0,
      redCards: 0,
      minutesPlayed: 0,
    };

    setForm((current) => ({
      ...current,
      seasonStats: [...(current.seasonStats ?? []), newSeason],
    }));
  }

  function removeSeason(id: string) {
    setForm((current) => ({
      ...current,
      seasonStats: (current.seasonStats ?? []).filter((stat) => stat.id !== id),
    }));
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setPhotoError("");

    if (!file.type.startsWith("image/")) {
      setPhotoError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setPhotoError("The image must be smaller than 2 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        update("photoUrl", reader.result);
      }
    };

    reader.onerror = () => {
      setPhotoError("Unable to read this image. Try another file.");
    };

    reader.readAsDataURL(file);
  }

  function validateForm() {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      return "First name and last name are required.";
    }

    if (!form.nationality.trim()) {
      return "Nationality is required.";
    }

    if (!form.dateOfBirth) {
      return "Date of birth is required.";
    }

    if (
      !Number.isInteger(Number(form.squadNumber)) ||
      Number(form.squadNumber) < 1 ||
      Number(form.squadNumber) > 99
    ) {
      return "Squad number must be between 1 and 99.";
    }

    if (
      form.height !== "" &&
      (!Number.isInteger(Number(form.height)) || Number(form.height) < 0)
    ) {
      return "Height must be a valid whole number in centimetres.";
    }

    if (
      form.weight !== "" &&
      (!Number.isInteger(Number(form.weight)) || Number(form.weight) < 0)
    ) {
      return "Weight must be a valid whole number in kilograms.";
    }

    if (
      form.contractStart &&
      form.contractEnd &&
      form.contractEnd < form.contractStart
    ) {
      return "Contract end date cannot be earlier than contract start date.";
    }

    const numericFields = [
      form.appearances,
      form.goals,
      form.assists,
      form.yellowCards ?? 0,
      form.redCards ?? 0,
      form.minutesPlayed ?? 0,
    ];

    if (numericFields.some((value) => Number(value) < 0)) {
      return "Statistics cannot contain negative numbers.";
    }

    for (const stat of form.seasonStats ?? []) {
      if (!stat.season.trim()) {
        return "Please enter a season for every season statistics record.";
      }

      const stats = [
        stat.appearances,
        stat.goals,
        stat.assists,
        stat.yellowCards,
        stat.redCards,
        stat.minutesPlayed,
      ];

      if (
        stats.some(
          (value) => !Number.isInteger(Number(value)) || Number(value) < 0,
        )
      ) {
        return `Invalid statistics found for season ${stat.season}.`;
      }
    }

    return "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setFormError("");
    setIsSaving(true);

    const player: Player = {
      ...form,
      id: initialPlayer?.id ?? `PLY-${Date.now()}`,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      nationality: form.nationality.trim(),
      squadNumber: Number(form.squadNumber),
      appearances: Number(form.appearances),
      goals: Number(form.goals),
      assists: Number(form.assists),
      yellowCards: Number(form.yellowCards ?? 0),
      redCards: Number(form.redCards ?? 0),
      minutesPlayed: Number(form.minutesPlayed ?? 0),
      height: form.height === "" ? "" : Number(form.height),
      weight: form.weight === "" ? "" : Number(form.weight),
      joinedDate: form.joinedDate || new Date().toISOString().slice(0, 10),
      previousClubs: previousClubsText
        .split("\n")
        .map((club) => club.trim())
        .filter(Boolean),
      seasonStats: (form.seasonStats ?? []).map((stat) => ({
        ...stat,
        season: stat.season.trim(),
        appearances: Number(stat.appearances),
        goals: Number(stat.goals),
        assists: Number(stat.assists),
        yellowCards: Number(stat.yellowCards),
        redCards: Number(stat.redCards),
        minutesPlayed: Number(stat.minutesPlayed),
      })),
    };

    try {
      await onSubmit(player);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to save player. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/players"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#02167f]"
          >
            <ArrowLeft size={16} />
            Back to players
          </Link>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {initialPlayer ? "Edit Player" : "Add New Player"}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Enter the player&apos;s information and squad details.
          </p>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#00115f] disabled:opacity-60"
        >
          <Save size={17} />
          {isSaving ? "Saving..." : submitLabel}
        </button>
      </div>

      {formError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      {/* Player photo */}
      <section className={sectionClass}>
        <h2 className="text-lg font-bold text-slate-900">Player Photo</h2>
        <p className="mt-1 text-sm text-slate-500">
          Upload a clear player portrait. Maximum file size: 2 MB.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-5">
          <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            {form.photoUrl ? (
              <img
                src={form.photoUrl}
                alt="Player preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound size={42} className="text-slate-300" />
            )}
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ImagePlus size={17} />
              Upload Photo
            </button>

            {form.photoUrl && (
              <button
                type="button"
                onClick={() => update("photoUrl", "")}
                className="ml-3 text-sm font-medium text-red-600 hover:text-red-700"
              >
                Remove
              </button>
            )}

            {photoError && (
              <p className="mt-2 text-sm text-red-600">{photoError}</p>
            )}
          </div>
        </div>
      </section>

      {/* Personal information */}
      <section className={sectionClass}>
        <h2 className="text-lg font-bold text-slate-900">
          Personal Information
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <label className={labelClass}>
            First Name *
            <input
              required
              value={form.firstName}
              onChange={(e) => update("firstName", e.target.value)}
              className={inputClass}
              placeholder="e.g. Abdul"
            />
          </label>

          <label className={labelClass}>
            Last Name *
            <input
              required
              value={form.lastName}
              onChange={(e) => update("lastName", e.target.value)}
              className={inputClass}
              placeholder="e.g. Mohammed"
            />
          </label>

          <label className={labelClass}>
            Nationality *
            <input
              required
              value={form.nationality}
              onChange={(e) => update("nationality", e.target.value)}
              className={inputClass}
              placeholder="e.g. Ghanaian"
            />
          </label>

          <label className={labelClass}>
            Date of Birth *
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => update("dateOfBirth", e.target.value)}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Preferred Foot *
            <select
              required
              value={form.preferredFoot}
              onChange={(e) =>
                update(
                  "preferredFoot",
                  e.target.value as Player["preferredFoot"],
                )
              }
              className={inputClass}
            >
              <option value="Right">Right</option>
              <option value="Left">Left</option>
              <option value="Both">Both</option>
            </select>
          </label>

          <label className={labelClass}>
            Height (cm) *
            <input
              required
              type="number"
              min="0"
              value={form.height}
              onChange={(e) =>
                update(
                  "height",
                  e.target.value === "" ? "" : Number(e.target.value),
                )
              }
              className={inputClass}
              placeholder="e.g. 178"
            />
          </label>

          <label className={labelClass}>
            Weight (kg) *
            <input
              required
              type="number"
              min="0"
              value={form.weight}
              onChange={(e) =>
                update(
                  "weight",
                  e.target.value === "" ? "" : Number(e.target.value),
                )
              }
              className={inputClass}
              placeholder="e.g. 72"
            />
          </label>

          <label className={labelClass}>
            Date Joined *
            <input
              required
              type="date"
              value={form.joinedDate}
              onChange={(e) => update("joinedDate", e.target.value)}
              className={inputClass}
            />
          </label>
        </div>

        <label className={`${labelClass} mt-5 block`}>
          Player Biography
          <textarea
            rows={4}
            value={form.bio}
            onChange={(e) => update("bio", e.target.value)}
            className={inputClass}
            placeholder="Write a short player biography..."
          />
        </label>
      </section>

      {/* Squad information */}
      <section className={sectionClass}>
        <h2 className="text-lg font-bold text-slate-900">Squad Information</h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <label className={labelClass}>
            Squad Number *
            <input
              required
              type="number"
              min="1"
              max="99"
              value={form.squadNumber}
              onChange={(e) => update("squadNumber", Number(e.target.value))}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Position *
            <select
              value={form.position}
              onChange={(e) =>
                update("position", e.target.value as Player["position"])
              }
              className={inputClass}
            >
              <option value="Goalkeeper">Goalkeeper</option>
              <option value="Defender">Defender</option>
              <option value="Midfielder">Midfielder</option>
              <option value="Forward">Forward</option>
            </select>
          </label>

          <label className={labelClass}>
            Player Status
            <select
              value={form.status}
              onChange={(e) => updateStatus(e.target.value as PlayerStatus)}
              className={inputClass}
            >
              <option value="Active">Active</option>
              <option value="Injured">Injured</option>
              <option value="Suspended">Suspended</option>
              <option value="Transferred">Transferred</option>
              <option value="Loaned">Loaned</option>
            </select>
          </label>

          <label className={labelClass}>
            Availability
            <select
              value={form.availability ?? "Available"}
              onChange={(e) =>
                updateAvailability(e.target.value as PlayerAvailability)
              }
              className={inputClass}
            >
              <option value="Available">Available</option>
              <option value="Injured">Injured</option>
              <option value="Suspended">Suspended</option>
              <option value="Unavailable">Unavailable</option>
            </select>
          </label>

          <label className={labelClass}>
            Expected Return Date
            <input
              type="date"
              value={form.expectedReturnDate ?? ""}
              onChange={(e) => update("expectedReturnDate", e.target.value)}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Registration Status
            <select
              value={form.registrationStatus ?? "Pending"}
              onChange={(e) =>
                update(
                  "registrationStatus",
                  e.target.value as Player["registrationStatus"],
                )
              }
              className={inputClass}
            >
              <option value="Registered">Registered</option>
              <option value="Pending">Pending</option>
              <option value="Unregistered">Unregistered</option>
            </select>
          </label>
        </div>

        <label className={`${labelClass} mt-5 block`}>
          Availability / Medical Notes
          <textarea
            rows={3}
            value={form.availabilityNotes ?? ""}
            onChange={(e) => update("availabilityNotes", e.target.value)}
            className={inputClass}
            placeholder="Add injury details, suspension information or availability notes..."
          />
        </label>
        <label className={`${labelClass} mt-5 block`}>
          Medical Notes
          <textarea
            rows={3}
            value={form.medicalNotes ?? ""}
            onChange={(e) => update("medicalNotes", e.target.value)}
            className={inputClass}
            placeholder="Record relevant medical information..."
          />
        </label>
      </section>

      {/* Contract */}
      <section className={sectionClass}>
        <h2 className="text-lg font-bold text-slate-900">
          Contract Information
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className={labelClass}>
            Contract Start Date *
            <input
              type="date"
              value={form.contractStart ?? ""}
              onChange={(e) => update("contractStart", e.target.value)}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Contract End Date *
            <input
              type="date"
              value={form.contractEnd ?? ""}
              onChange={(e) => update("contractEnd", e.target.value)}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Contract Status
            <select
              value={form.contractStatus ?? "No Contract"}
              onChange={(e) =>
                update(
                  "contractStatus",
                  e.target.value as Player["contractStatus"],
                )
              }
              className={inputClass}
            >
              <option value="No Contract">No Contract</option>
              <option value="Active">Active</option>
              <option value="Expiring">Expiring</option>
              <option value="Expired">Expired</option>
            </select>
          </label>
        </div>
      </section>

      {/* Previous clubs */}
      <section className={sectionClass}>
        <h2 className="text-lg font-bold text-slate-900">Previous Clubs</h2>

        <p className="mt-1 text-sm text-slate-500">Enter one club per line.</p>

        <textarea
          rows={4}
          value={previousClubsText}
          onChange={(e) => setPreviousClubsText(e.target.value)}
          className={inputClass}
          placeholder={"Example:\nYendi United\nNorthern Stars FC"}
        />
      </section>

      {/* Career statistics */}
      <section className={sectionClass}>
        <h2 className="text-lg font-bold text-slate-900">Career Statistics</h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              ["appearances", "Appearances"],
              ["goals", "Goals"],
              ["assists", "Assists"],
              ["yellowCards", "Yellow Cards"],
              ["redCards", "Red Cards"],
              ["minutesPlayed", "Minutes Played"],
            ] as const
          ).map(([field, title]) => (
            <label key={field} className={labelClass}>
              {title}
              <input
                type="number"
                min="0"
                value={form[field] ?? 0}
                onChange={(e) =>
                  update(field, Math.max(0, Number(e.target.value)))
                }
                className={inputClass}
              />
            </label>
          ))}
        </div>
      </section>

      {/* Season statistics */}
      <section className={sectionClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Season Statistics
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Record performance for each season.
            </p>
          </div>

          <button
            type="button"
            onClick={addSeason}
            className="inline-flex items-center gap-2 rounded-xl border border-[#02167f]/20 px-4 py-2.5 text-sm font-semibold text-[#02167f] hover:bg-blue-50"
          >
            <Plus size={16} />
            Add Season
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {(form.seasonStats ?? []).map((stat, index) => (
            <div
              key={stat.id}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-slate-800">
                  Season {index + 1}
                </h3>

                <button
                  type="button"
                  onClick={() => removeSeason(stat.id)}
                  className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                  aria-label="Remove season"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className={labelClass}>
                  Season
                  <input
                    value={stat.season}
                    onChange={(e) =>
                      updateSeasonStat(stat.id, "season", e.target.value)
                    }
                    className={inputClass}
                    placeholder="2026/2027"
                  />
                </label>

                {(
                  [
                    ["appearances", "Appearances"],
                    ["goals", "Goals"],
                    ["assists", "Assists"],
                    ["yellowCards", "Yellow Cards"],
                    ["redCards", "Red Cards"],
                    ["minutesPlayed", "Minutes Played"],
                  ] as const
                ).map(([field, title]) => (
                  <label key={field} className={labelClass}>
                    {title}
                    <input
                      type="number"
                      min="0"
                      value={stat[field]}
                      onChange={(e) =>
                        updateSeasonStat(
                          stat.id,
                          field,
                          Math.max(0, Number(e.target.value)),
                        )
                      }
                      className={inputClass}
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}

          {(!form.seasonStats || form.seasonStats.length === 0) && (
            <p className="rounded-xl border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500">
              No season statistics added yet.
            </p>
          )}
        </div>
      </section>

      <div className="flex flex-wrap justify-end gap-3">
        <Link
          href="/admin/players"
          className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-6 py-3 text-sm font-semibold text-white hover:bg-[#00115f] disabled:opacity-60"
        >
          <Save size={17} />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
