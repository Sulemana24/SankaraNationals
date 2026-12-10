"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Edit3,
  Footprints,
  Goal,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { usePlayers, usePlayerStoreReady } from "@/lib/stores/player-store";

import type { Player } from "@/lib/types/player";

function formatDate(date?: string) {
  if (!date) return "Not provided";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: Player["status"]) {
  switch (status) {
    case "Active":
      return "bg-emerald-50 text-emerald-700";
    case "Injured":
      return "bg-amber-50 text-amber-700";
    case "Suspended":
      return "bg-red-50 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function getRegistrationStyle(status?: Player["registrationStatus"]) {
  switch (status) {
    case "Registered":
      return "bg-emerald-50 text-emerald-700";
    case "Unregistered":
      return "bg-red-50 text-red-700";
    default:
      return "bg-amber-50 text-amber-700";
  }
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value?: string | number;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-800">
        {value === undefined || value === "" ? "Not provided" : value}
      </p>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Goal;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <div className="rounded-xl bg-blue-50 p-2.5 text-[#02167f]">
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

interface PlayerProfileClientProps {
  playerId: string;
}

export default function PlayerProfileClient({
  playerId,
}: PlayerProfileClientProps) {
  const router = useRouter();

  const players = usePlayers();
  const isReady = usePlayerStoreReady();

  const player = players.find((item) => item.id === playerId);

  if (!isReady) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-slate-500">Loading player profile...</p>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-slate-900">Player not found</h1>

        <p className="mt-2 text-sm text-slate-500">
          The requested player could not be found.
        </p>

        <button
          onClick={() => router.push("/admin/players")}
          className="mt-5 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white hover:bg-[#00115f]"
        >
          Back to Players
        </button>
      </div>
    );
  }

  const seasonStats = player.seasonStats ?? [];
  const previousClubs = player.previousClubs ?? [];

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/players"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#02167f]"
        >
          <ArrowLeft size={17} />
          Back to Players
        </Link>

        <Link
          href={`/admin/players/${player.id}/edit`}
          className="inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white hover:bg-[#00115f]"
        >
          <Edit3 size={16} />
          Edit Player
        </Link>
      </div>

      {/* Profile header */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="h-2 bg-[#02167f]" />

        <div className="flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:p-8">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100">
            {player.photoUrl ? (
              <img
                src={player.photoUrl}
                alt={`${player.firstName} ${player.lastName}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound size={45} className="text-slate-300" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-lg bg-[#02167f] px-3 py-1.5 text-sm font-bold text-white">
                #{player.squadNumber}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(player.status)}`}
              >
                {player.status}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {player.firstName} {player.lastName}
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              {player.position} ·{" "}
              {player.nationality || "Nationality not provided"}
            </p>

            <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2">
                <Footprints size={16} />
                {player.preferredFoot} foot
              </span>

              <span className="inline-flex items-center gap-2">
                <CalendarDays size={16} />
                Joined {formatDate(player.joinedDate)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Career statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Appearances"
          value={player.appearances}
          icon={CalendarDays}
        />

        <StatCard label="Goals" value={player.goals} icon={Goal} />

        <StatCard label="Assists" value={player.assists} icon={Footprints} />

        <StatCard
          label="Minutes Played"
          value={player.minutesPlayed ?? 0}
          icon={Clock3}
        />
      </section>

      {/* Personal and squad details */}
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold text-slate-900">
            Personal Information
          </h2>

          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-6">
            <InfoItem label="First Name" value={player.firstName} />
            <InfoItem label="Last Name" value={player.lastName} />
            <InfoItem label="Nationality" value={player.nationality} />
            <InfoItem
              label="Date of Birth"
              value={formatDate(player.dateOfBirth)}
            />
            <InfoItem label="Preferred Foot" value={player.preferredFoot} />
            <InfoItem
              label="Height"
              value={player.height ? `${player.height} cm` : undefined}
            />
            <InfoItem
              label="Weight"
              value={player.weight ? `${player.weight} kg` : undefined}
            />
            <InfoItem
              label="Date Joined"
              value={formatDate(player.joinedDate)}
            />
          </div>

          {player.bio && (
            <div className="mt-7 border-t border-slate-100 pt-5">
              <h3 className="text-sm font-semibold text-slate-700">
                Biography
              </h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {player.bio}
              </p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold text-slate-900">
            Squad & Registration
          </h2>

          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-6">
            <InfoItem label="Squad Number" value={`#${player.squadNumber}`} />
            <InfoItem label="Position" value={player.position} />
            <InfoItem label="Player Status" value={player.status} />
            <InfoItem
              label="Availability"
              value={player.availability ?? "Available"}
            />
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Registration
                </p>
                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getRegistrationStyle(player.registrationStatus)}`}
                >
                  {player.registrationStatus ?? "Pending"}
                </span>
              </div>

              <ShieldCheck size={24} className="text-slate-300" />
            </div>

            {player.availabilityNotes && (
              <div className="mt-5">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Availability Notes
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {player.availabilityNotes}
                </p>
              </div>
            )}

            {player.expectedReturnDate && (
              <div className="mt-4">
                <InfoItem
                  label="Expected Return"
                  value={formatDate(player.expectedReturnDate)}
                />
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Contract */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-lg font-bold text-slate-900">
          Contract Information
        </h2>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <InfoItem
            label="Contract Start"
            value={formatDate(player.contractStart)}
          />
          <InfoItem
            label="Contract End"
            value={formatDate(player.contractEnd)}
          />
        </div>

        {!player.contractStart && !player.contractEnd && (
          <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
            No contract dates have been recorded for this player.
          </p>
        )}
      </section>

      {/* Season performance */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Season Performance
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Statistics recorded for individual seasons.
          </p>
        </div>

        {seasonStats.length > 0 ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-4 py-3">Season</th>
                  <th className="px-4 py-3">Apps</th>
                  <th className="px-4 py-3">Goals</th>
                  <th className="px-4 py-3">Assists</th>
                  <th className="px-4 py-3">Yellow</th>
                  <th className="px-4 py-3">Red</th>
                  <th className="px-4 py-3">Minutes</th>
                </tr>
              </thead>

              <tbody>
                {seasonStats.map((stat) => (
                  <tr
                    key={stat.id}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="px-4 py-4 font-semibold text-slate-800">
                      {stat.season || "Unnamed season"}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {stat.appearances}
                    </td>
                    <td className="px-4 py-4 text-slate-600">{stat.goals}</td>
                    <td className="px-4 py-4 text-slate-600">{stat.assists}</td>
                    <td className="px-4 py-4 text-slate-600">
                      {stat.yellowCards}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {stat.redCards}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {stat.minutesPlayed.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-5 rounded-xl border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500">
            No season statistics have been recorded yet.
          </p>
        )}
      </section>

      {/* Previous clubs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-lg font-bold text-slate-900">Previous Clubs</h2>

        {previousClubs.length > 0 ? (
          <div className="mt-5 flex flex-wrap gap-3">
            {previousClubs.map((club, index) => (
              <span
                key={`${club}-${index}`}
                className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
              >
                {club}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            No previous clubs recorded.
          </p>
        )}
      </section>
    </div>
  );
}
