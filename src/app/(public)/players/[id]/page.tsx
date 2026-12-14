import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Footprints,
  Goal,
  Shield,
  UserRound,
} from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { getPlayerById, getPlayerStatistics } from "@/lib/data/players-server";
import { formatDate } from "@/lib/utils";

function getStatusStyle(status: string) {
  switch (status) {
    case "active":
      return "bg-emerald-50 text-emerald-700";
    case "injured":
      return "bg-amber-50 text-amber-700";
    case "suspended":
      return "bg-red-50 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-[#b58b00]">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-[#02167f]">
        {value === undefined || value === null || value === ""
          ? "Not provided"
          : value}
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
    <div className="rounded-lg border border-[#02167f]/10 p-5 transition-colors hover:border-[#ffd014]">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-widest text-[#b58b00]">
          {label}
        </p>
        <div className="rounded-lg bg-[#02167f] p-2 text-[#ffd014]">
          <Icon size={18} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-black text-[#02167f]">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

async function PlayerProfile({ id }: { id: string }) {
  const [player, stats] = await Promise.all([
    getPlayerById(id),
    getPlayerStatistics(id),
  ]);

  if (!player) notFound();

  const fullName = `${player.first_name} ${player.last_name}`;

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-custom space-y-10">
        <Link
          href="/players"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#02167f] hover:text-[#b58b00]"
        >
          <ArrowLeft size={15} />
          Back to Squad
        </Link>

        {/* Profile header */}
        <div className="grid gap-6 rounded-lg border border-[#02167f]/10 p-5 sm:grid-cols-[200px_1fr] md:p-7">
          <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg bg-[#02167f]">
            {player.photo_url ? (
              <img
                src={player.photo_url}
                alt={fullName}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <Shield className="h-16 w-16 text-[#ffd014]/50" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {player.squad_number !== null && (
                <span className="rounded bg-[#ffd014] px-2 py-1 text-[10px] font-bold uppercase text-[#02167f]">
                  #{player.squad_number}
                </span>
              )}
              <span className="rounded bg-[#02167f] px-2 py-1 text-[10px] font-bold uppercase text-white">
                {player.position}
              </span>
              <span
                className={`rounded px-2 py-1 text-[10px] font-bold uppercase ${getStatusStyle(player.status)}`}
              >
                {player.status}
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-black uppercase text-[#02167f] sm:text-4xl">
              {fullName}
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              {player.nationality || "Nationality not provided"}
            </p>

            <div className="mt-5 flex flex-wrap gap-5 text-xs text-gray-500">
              <span className="inline-flex items-center gap-2">
                <Footprints size={15} className="text-[#b58b00]" />
                {player.preferred_foot} foot
              </span>
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={15} className="text-[#b58b00]" />
                Joined {formatDate(player.joined_date)}
              </span>
            </div>
          </div>
        </div>

        {/* Career statistics */}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#02167f]">
            The Numbers
          </p>
          <h2 className="mt-2 text-2xl font-black uppercase text-[#02167f]">
            Career Statistics
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Appearances"
              value={player.appearances}
              icon={CalendarDays}
            />
            <StatCard label="Goals" value={player.goals} icon={Goal} />
            <StatCard
              label="Assists"
              value={player.assists}
              icon={Footprints}
            />
          </div>
        </div>

        {/* Personal + squad details */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-[#02167f]/10 p-5 md:p-7">
            <p className="text-xs font-bold uppercase tracking-widest text-[#02167f]">
              Off the Pitch
            </p>
            <h2 className="mt-2 text-xl font-black uppercase text-[#02167f]">
              Personal Information
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-6">
              <InfoItem label="First Name" value={player.first_name} />
              <InfoItem label="Last Name" value={player.last_name} />
              <InfoItem label="Nationality" value={player.nationality} />
              <InfoItem
                label="Date of Birth"
                value={formatDate(player.date_of_birth)}
              />
              <InfoItem label="Preferred Foot" value={player.preferred_foot} />
              <InfoItem
                label="Height"
                value={player.height_cm ? `${player.height_cm} cm` : undefined}
              />
              <InfoItem
                label="Weight"
                value={player.weight_kg ? `${player.weight_kg} kg` : undefined}
              />
              <InfoItem
                label="Date Joined"
                value={formatDate(player.joined_date)}
              />
            </div>

            {player.biography && (
              <div className="mt-7 border-t border-[#02167f]/10 pt-5">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#b58b00]">
                  Biography
                </h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                  {player.biography}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-[#02167f]/10 p-5 md:p-7">
            <p className="text-xs font-bold uppercase tracking-widest text-[#02167f]">
              On the Pitch
            </p>
            <h2 className="mt-2 text-xl font-black uppercase text-[#02167f]">
              Squad Details
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-6">
              <InfoItem
                label="Squad Number"
                value={
                  player.squad_number !== null
                    ? `#${player.squad_number}`
                    : undefined
                }
              />
              <InfoItem label="Position" value={player.position} />
              <InfoItem label="Status" value={player.status} />
              <InfoItem label="Joined" value={formatDate(player.joined_date)} />
              {player.left_date && (
                <InfoItem
                  label="Left Club"
                  value={formatDate(player.left_date)}
                />
              )}
            </div>

            <div className="mt-6 flex items-center justify-end border-t border-[#02167f]/10 pt-5">
              {/* <Shield size={24} className="text-[#02167f]/20" /> */}
            </div>
          </div>
        </div>

        {/* Season performance */}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#02167f]">
            By Season
          </p>
          <h2 className="mt-2 text-2xl font-black uppercase text-[#02167f]">
            Season Performance
          </h2>

          {stats.length > 0 ? (
            <div className="mt-6 overflow-x-auto rounded-lg border border-[#02167f]/10">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#02167f]/10 text-[10px] font-bold uppercase tracking-widest text-[#b58b00]">
                    <th className="px-4 py-3">Season</th>
                    <th className="px-4 py-3">Competition</th>
                    <th className="px-4 py-3">Apps</th>
                    <th className="px-4 py-3">Goals</th>
                    <th className="px-4 py-3">Assists</th>
                    <th className="px-4 py-3">Yellow</th>
                    <th className="px-4 py-3">Red</th>
                    <th className="px-4 py-3">Minutes</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.map((stat) => (
                    <tr
                      key={stat.id}
                      className="border-b border-[#02167f]/5 last:border-0"
                    >
                      <td className="px-4 py-4 font-bold uppercase text-[#02167f]">
                        {stat.season?.name || "—"}
                      </td>
                      <td className="px-4 py-4 text-gray-600">
                        {stat.competition?.short_name ||
                          stat.competition?.name ||
                          "—"}
                      </td>
                      <td className="px-4 py-4 text-gray-600">
                        {stat.appearances}
                      </td>
                      <td className="px-4 py-4 text-gray-600">{stat.goals}</td>
                      <td className="px-4 py-4 text-gray-600">
                        {stat.assists}
                      </td>
                      <td className="px-4 py-4 text-gray-600">
                        {stat.yellow_cards}
                      </td>
                      <td className="px-4 py-4 text-gray-600">
                        {stat.red_cards}
                      </td>
                      <td className="px-4 py-4 text-gray-600">
                        {stat.minutes_played.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-6 rounded-lg bg-gray-50 p-8 text-center text-sm text-gray-500">
              No season statistics have been recorded yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default async function PlayerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const player = await getPlayerById(id);

  return (
    <>
      <PageHero
        eyebrow="The Squad"
        title={player ? player.last_name : "Player Profile"}
        description={
          player
            ? `${player.position} · ${player.nationality}${player.squad_number !== null ? ` · #${player.squad_number}` : ""}`
            : "Player profile"
        }
        breadcrumbs={[
          { label: "Football" },
          { label: "First Team", href: "/players" },
          { label: player ? player.last_name : "Player" },
        ]}
      />
      <Suspense fallback={<div className="h-96" />}>
        <PlayerProfile id={id} />
      </Suspense>
    </>
  );
}
