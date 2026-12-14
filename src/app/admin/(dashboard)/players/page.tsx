"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Download,
  Filter,
  Footprints,
  MoreHorizontal,
  Pencil,
  Search,
  ShieldCheck,
  Target,
  Trash2,
  UserRoundPlus,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import {
  usePlayers,
  updatePlayer,
  deletePlayer as removePlayer,
} from "@/lib/stores/player-store";
import DeletePlayerDialog from "./DeletePlayerDialog";
import type { Player, PlayerStatus } from "@/lib/types/player";

const statusStyles: Record<PlayerStatus, string> = {
  Active: "bg-emerald-50 text-emerald-700",
  Injured: "bg-amber-50 text-amber-700",
  Suspended: "bg-red-50 text-red-700",
  Transferred: "bg-blue-50 text-blue-700",
  Loaned: "bg-purple-50 text-purple-700",
};

const positions = [
  "All Positions",
  "Goalkeeper",
  "Defender",
  "Midfielder",
  "Forward",
];

const statuses = [
  "All Statuses",
  "Active",
  "Injured",
  "Suspended",
  "Transferred",
  "Loaned",
];

function PlayerAvatar({ player }: { player: Player }) {
  const initials = `${player.firstName?.charAt(0) ?? ""}${player.lastName?.charAt(0) ?? ""}`;

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#02167f]/10 text-sm font-bold text-[#02167f]">
      {player.photoUrl ? (
        <img
          src={player.photoUrl}
          alt={`${player.firstName} ${player.lastName}`}
          className="h-full w-full object-cover"
        />
      ) : (
        initials.toUpperCase()
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: PlayerStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        statusStyles[status] ?? statusStyles.Active
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function AdminStatCard({
  title,
  value,
  description,
  icon: Icon,
  accent,
}: {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  accent: "navy" | "green" | "yellow" | "blue";
}) {
  const accentStyles = {
    navy: "bg-[#02167f]/10 text-[#02167f]",
    green: "bg-emerald-50 text-emerald-600",
    yellow: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${accentStyles[accent]}`}
        >
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-500">{description}</p>
    </div>
  );
}

export default function PlayersPage() {
  const players = usePlayers();
  const router = useRouter();

  const [playerToDelete, setPlayerToDelete] = useState<Player | null>(null);
  const [search, setSearch] = useState("");
  const [positionFilter, setPositionFilter] = useState("All Positions");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const stats = useMemo(
    () => ({
      total: players.length,
      active: players.filter((player) => player.status === "Active").length,
      goals: players.reduce((sum, player) => sum + player.goals, 0),
      assists: players.reduce((sum, player) => sum + player.assists, 0),
    }),
    [players],
  );

  const filteredPlayers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return players.filter((player) => {
      const fullName = `${player.firstName} ${player.lastName}`.toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        fullName.includes(normalizedSearch) ||
        player.position.toLowerCase().includes(normalizedSearch) ||
        String(player.squadNumber).includes(normalizedSearch) ||
        player.nationality.toLowerCase().includes(normalizedSearch);

      const matchesPosition =
        positionFilter === "All Positions" ||
        player.position === positionFilter;

      const matchesStatus =
        statusFilter === "All Statuses" || player.status === statusFilter;

      return matchesSearch && matchesPosition && matchesStatus;
    });
  }, [players, search, positionFilter, statusFilter]);

  const clearFilters = () => {
    setSearch("");
    setPositionFilter("All Positions");
    setStatusFilter("All Statuses");
  };

  const openAddPage = () => {
    router.push("/admin/players/new");
  };

  const openEditPage = (player: Player) => {
    setOpenMenu(null);
    router.push(`/admin/players/${player.id}/edit`);
  };

  const togglePlayerStatus = async (player: Player) => {
    const isActive = player.availability !== "Unavailable";

    const result = await updatePlayer({
      ...player,
      availability: isActive ? "Unavailable" : "Available",
    });

    if (!result.success) {
      window.alert(result.message);
    }

    setOpenMenu(null);
  };

  const confirmDelete = async (id: string) => {
    const result = await removePlayer(id);

    if (!result.success) {
      window.alert(result.message);
      return;
    }

    setPlayerToDelete(null);
    setOpenMenu(null);
  };

  const exportPlayers = () => {
    if (filteredPlayers.length === 0) {
      window.alert("There are no players to export.");
      return;
    }

    const headers = [
      "Player ID",
      "Squad Number",
      "First Name",
      "Last Name",
      "Position",
      "Nationality",
      "Date of Birth",
      "Preferred Foot",
      "Appearances",
      "Goals",
      "Assists",
      "Yellow Cards",
      "Red Cards",
      "Minutes Played",
      "Player Status",
      "Availability",
      "Expected Return",
      "Registration",
      "Joined Date",
      "Contract Start",
      "Contract End",
    ];

    const rows = filteredPlayers.map((player) => [
      player.id,
      player.squadNumber,
      player.firstName,
      player.lastName,
      player.position,
      player.nationality,
      player.dateOfBirth,
      player.preferredFoot,
      player.appearances,
      player.goals,
      player.assists,
      player.yellowCards ?? 0,
      player.redCards ?? 0,
      player.minutesPlayed ?? 0,
      player.status,
      player.availability ?? "Available",
      player.expectedReturnDate ?? "",
      player.registrationStatus ?? "Pending",
      player.joinedDate,
      player.contractStart ?? "",
      player.contractEnd ?? "",
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "sankara-nationals-squad.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7 pb-10">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <span>Club Management</span>
            <span>/</span>
            <span className="font-medium text-[#02167f]">Players</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Players
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your squad, player profiles and performance statistics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={exportPlayers}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Download size={17} />
            Export
          </button>

          <button
            type="button"
            onClick={openAddPage}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#02167f] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#03115e]"
          >
            <UserRoundPlus size={17} />
            Add Player
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          title="Total Players"
          value={stats.total}
          description="Players registered in the squad"
          icon={Users}
          accent="navy"
        />

        <AdminStatCard
          title="Active Players"
          value={stats.active}
          description="Players currently marked active"
          icon={ShieldCheck}
          accent="green"
        />

        <AdminStatCard
          title="Total Goals"
          value={stats.goals}
          description="Combined player goals"
          icon={Target}
          accent="yellow"
        />

        <AdminStatCard
          title="Total Assists"
          value={stats.assists}
          description="Combined player assists"
          icon={Footprints}
          accent="blue"
        />
      </div>

      {/* Squad overview */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5">
          <h2 className="font-bold text-slate-900">Squad Overview</h2>
          <p className="mt-1 text-sm text-slate-500">
            Player distribution by position
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {(
            [
              ["Goalkeepers", "Goalkeeper"],
              ["Defenders", "Defender"],
              ["Midfielders", "Midfielder"],
              ["Forwards", "Forward"],
            ] as const
          ).map(([label, position]) => {
            const count = players.filter(
              (player) => player.position === position,
            ).length;

            return (
              <div key={position} className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {String(count).padStart(2, "0")}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Player directory */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-bold text-slate-900">Squad Directory</h2>
              <p className="mt-1 text-sm text-slate-500">
                Showing {filteredPlayers.length} of {players.length} players
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 sm:w-64">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search players..."
                  aria-label="Search players"
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-9 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="relative">
                <Filter
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={positionFilter}
                  onChange={(event) => setPositionFilter(event.target.value)}
                  aria-label="Filter by position"
                  className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-700 outline-none focus:border-[#02167f] sm:w-44"
                >
                  {positions.map((position) => (
                    <option key={position} value={position}>
                      {position}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>

              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  aria-label="Filter by status"
                  className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm text-slate-700 outline-none focus:border-[#02167f] sm:w-40"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>
          </div>

          {(search ||
            positionFilter !== "All Positions" ||
            statusFilter !== "All Statuses") && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 text-sm font-semibold text-[#02167f] hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-4">Player</th>
                <th className="px-4 py-4">Position</th>
                <th className="px-4 py-4">Apps</th>
                <th className="px-4 py-4">Goals</th>
                <th className="px-4 py-4">Assists</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredPlayers.map((player) => (
                <tr key={player.id} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <PlayerAvatar player={player} />

                      <div>
                        <Link
                          href={`/admin/players/${player.id}`}
                          className="font-semibold text-slate-900 transition hover:text-[#02167f]"
                        >
                          {player.firstName} {player.lastName}
                        </Link>

                        <p className="mt-0.5 text-xs text-slate-500">
                          #{player.squadNumber} · {player.nationality}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-600">
                    {player.position}
                  </td>

                  <td className="px-4 py-4 text-sm font-medium text-slate-700">
                    {player.appearances}
                  </td>

                  <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                    {player.goals}
                  </td>

                  <td className="px-4 py-4 text-sm font-medium text-slate-700">
                    {player.assists}
                  </td>

                  <td className="px-4 py-4">
                    <StatusBadge status={player.status} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditPage(player)}
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-[#02167f]"
                        title="Edit player"
                        aria-label={`Edit ${player.firstName} ${player.lastName}`}
                      >
                        <Pencil size={16} />
                      </button>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenu(
                              openMenu === player.id ? null : player.id,
                            )
                          }
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
                          title="More actions"
                          aria-label={`More actions for ${player.firstName} ${player.lastName}`}
                        >
                          <MoreHorizontal size={18} />
                        </button>

                        {openMenu === player.id && (
                          <div className="absolute right-0 top-10 z-20 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                            <button
                              type="button"
                              onClick={() => togglePlayerStatus(player)}
                              className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                            >
                              {player.availability === "Unavailable"
                                ? "Activate player"
                                : "Deactivate player"}
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditPage(player)}
                              className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                            >
                              Edit details
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setPlayerToDelete(player);
                                setOpenMenu(null);
                              }}
                              className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                            >
                              Delete player
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile player cards */}
        <div className="divide-y divide-slate-100 md:hidden">
          {filteredPlayers.map((player) => (
            <div key={player.id} className="space-y-4 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <PlayerAvatar player={player} />

                  <div className="min-w-0">
                    <Link
                      href={`/admin/players/${player.id}`}
                      className="truncate font-semibold text-slate-900 transition hover:text-[#02167f]"
                    >
                      {player.firstName} {player.lastName}
                    </Link>

                    <p className="mt-0.5 text-xs text-slate-500">
                      #{player.squadNumber} · {player.position}
                    </p>
                  </div>
                </div>

                <StatusBadge status={player.status} />
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3">
                <div>
                  <p className="text-xs text-slate-500">Apps</p>
                  <p className="mt-1 font-bold text-slate-900">
                    {player.appearances}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Goals</p>
                  <p className="mt-1 font-bold text-slate-900">
                    {player.goals}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Assists</p>
                  <p className="mt-1 font-bold text-slate-900">
                    {player.assists}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEditPage(player)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => togglePlayerStatus(player)}
                  className="flex-1 rounded-lg border border-slate-200 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {player.availability === "Unavailable"
                    ? "Activate"
                    : "Deactivate"}
                </button>

                <button
                  type="button"
                  onClick={() => setPlayerToDelete(player)}
                  className="rounded-lg border border-red-100 px-3 py-2 text-red-600 hover:bg-red-50"
                  aria-label={`Delete ${player.firstName} ${player.lastName}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {filteredPlayers.length === 0 && (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Users size={25} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No players found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filter settings.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 text-sm font-semibold text-[#02167f] hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}

        {filteredPlayers.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3">
            <p className="text-xs text-slate-500">
              Displaying {filteredPlayers.length} player
              {filteredPlayers.length !== 1 ? "s" : ""}
            </p>
          </div>
        )}
      </section>

      {/* Delete confirmation */}
      <DeletePlayerDialog
        player={playerToDelete}
        onClose={() => setPlayerToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
