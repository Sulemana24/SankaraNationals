"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Building2,
  MapPin,
  Eye,
  Pencil,
  Trash2,
  ShieldCheck,
  Clock,
  AlertCircle,
  X,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";

import {
  useClubs,
  useClubStoreReady,
  deleteClub,
} from "@/lib/stores/club-store";

import type { ClubCategory, ClubVerificationStatus } from "@/lib/types/club";

const categories: ClubCategory[] = [
  "Premier League",
  "Division One",
  "Division Two",
  "Colts",
  "Academy",
  "Other",
];

const verificationStatuses: ClubVerificationStatus[] = [
  "Verified",
  "Pending",
  "Unverified",
];

function VerificationBadge({ status }: { status: ClubVerificationStatus }) {
  const styles: Record<ClubVerificationStatus, string> = {
    Verified: "bg-green-50 text-green-700",
    Pending: "bg-amber-50 text-amber-700",
    Unverified: "bg-slate-100 text-slate-600",
  };

  const Icon =
    status === "Verified"
      ? ShieldCheck
      : status === "Pending"
        ? Clock
        : AlertCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}
    >
      <Icon size={13} />
      {status}
    </span>
  );
}

export default function ClubsPage() {
  const clubs = useClubs();
  const isReady = useClubStoreReady();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedClub, setSelectedClub] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const filteredClubs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return clubs.filter((club) => {
      const matchesSearch =
        !query ||
        club.name.toLowerCase().includes(query) ||
        club.shortName.toLowerCase().includes(query) ||
        club.location.toLowerCase().includes(query) ||
        club.region.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "All" || club.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" || club.verificationStatus === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [clubs, search, categoryFilter, statusFilter]);

  const verifiedCount = clubs.filter(
    (club) => club.verificationStatus === "Verified",
  ).length;

  const pendingCount = clubs.filter(
    (club) => club.verificationStatus === "Pending",
  ).length;

  const unverifiedCount = clubs.filter(
    (club) => club.verificationStatus === "Unverified",
  ).length;

  function openDeleteModal(id: string, name: string) {
    setSelectedClub({ id, name });
    setDeleteModalOpen(true);
  }

  async function handleDelete() {
    if (!selectedClub) return;

    const result = await deleteClub(selectedClub.id);

    if (result.success) {
      setDeleteModalOpen(false);
      setSelectedClub(null);
    }
  }

  if (!isReady) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[#02167f]" />
          <p className="mt-3 text-sm text-slate-500">
            Loading club directory...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-slate-500">Club Management</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#02167f]">
            Club Directory
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Register and manage clubs participating in competitions.
          </p>
        </div>

        <Link
          href="/admin/clubs/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-900"
        >
          <Plus size={18} />
          Add New Club
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Clubs"
          value={clubs.length}
          icon={<Building2 size={20} />}
          description="Registered clubs"
        />

        <SummaryCard
          label="Verified"
          value={verifiedCount}
          icon={<ShieldCheck size={20} />}
          description="Approved clubs"
        />

        <SummaryCard
          label="Pending"
          value={pendingCount}
          icon={<Clock size={20} />}
          description="Awaiting verification"
        />

        <SummaryCard
          label="Unverified"
          value={unverifiedCount}
          icon={<AlertCircle size={20} />}
          description="Not yet verified"
        />
      </div>

      {/* Directory */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Registered Clubs</h2>
              <p className="mt-1 text-xs text-slate-500">
                {filteredClubs.length} club
                {filteredClubs.length === 1 ? "" : "s"} found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search clubs..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[#02167f] sm:w-64"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#02167f]"
              >
                <option value="All">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#02167f]"
              >
                <option value="All">All Statuses</option>
                {verificationStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filteredClubs.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Building2 size={36} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-bold text-slate-800">No clubs found</h3>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
            <Link
              href="/admin/clubs/new"
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#02167f] hover:underline"
            >
              <Plus size={16} />
              Register a club
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">Club</th>
                    <th className="px-5 py-4 font-bold">Location</th>
                    <th className="px-5 py-4 font-bold">Category</th>
                    <th className="px-5 py-4 font-bold">Verification</th>
                    <th className="px-5 py-4 text-right font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredClubs.map((club) => (
                    <tr
                      key={club.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <ClubAvatar
                            name={club.name}
                            crestUrl={club.crestUrl}
                          />
                          <div>
                            <p className="font-bold text-slate-800">
                              {club.name}
                            </p>
                            <p className="text-xs text-slate-400">
                              {club.shortName} · {club.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 text-sm text-slate-600">
                          <MapPin size={14} className="text-slate-400" />
                          {club.location}
                        </div>
                        <p className="mt-1 pl-5 text-xs text-slate-400">
                          {club.region}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                          {club.category}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <VerificationBadge status={club.verificationStatus} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <ActionLink
                            href={`/admin/clubs/${club.id}`}
                            label="View club"
                            icon={<Eye size={16} />}
                          />
                          <ActionLink
                            href={`/admin/clubs/${club.id}/edit`}
                            label="Edit club"
                            icon={<Pencil size={16} />}
                          />
                          <button
                            type="button"
                            onClick={() => openDeleteModal(club.id, club.name)}
                            aria-label={`Delete ${club.name}`}
                            title="Delete club"
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 p-4 md:hidden">
              {filteredClubs.map((club) => (
                <div
                  key={club.id}
                  className="rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex items-start gap-3">
                    <ClubAvatar name={club.name} crestUrl={club.crestUrl} />

                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-800">{club.name}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {club.shortName} · {club.category}
                      </p>
                      <div className="mt-2">
                        <VerificationBadge status={club.verificationStatus} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                    <MapPin size={14} />
                    {club.location}, {club.region}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <Link
                      href={`/admin/clubs/${club.id}`}
                      className="text-xs font-bold text-[#02167f]"
                    >
                      View details
                    </Link>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/clubs/${club.id}/edit`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                        aria-label="Edit club"
                      >
                        <Pencil size={16} />
                      </Link>

                      <button
                        type="button"
                        onClick={() => openDeleteModal(club.id, club.name)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete club"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
          <p className="text-xs text-slate-400">
            Showing {filteredClubs.length} of {clubs.length} clubs
          </p>
          <Link
            href="/admin/clubs/new"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#02167f] hover:underline"
          >
            Add club <ChevronRight size={14} />
          </Link>
        </div>
      </div>
      {/* Delete Confirmation Modal */}
      {deleteModalOpen && selectedClub && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setDeleteModalOpen(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-club-title"
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <h2
                id="delete-club-title"
                className="text-lg font-extrabold text-[#02167f]"
              >
                Delete Club
              </h2>

              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="px-6 py-7 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <Trash2 size={30} />
              </div>

              <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                Are you sure?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                You are about to delete{" "}
                <span className="font-bold text-slate-800">
                  {selectedClub.name}
                </span>{" "}
                from the club directory.
              </p>

              <p className="mt-2 text-xs font-medium text-red-600">
                This action cannot be undone.
              </p>
            </div>

            {/* Footer */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
              >
                <CheckCircle2 size={16} />
                Yes, Delete Club
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
  description,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#02167f]">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-3xl font-extrabold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
}

function ClubAvatar({ name, crestUrl }: { name: string; crestUrl?: string }) {
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
      {crestUrl ? (
        <img
          src={crestUrl}
          alt={`${name} crest`}
          className="h-full w-full object-contain"
        />
      ) : (
        <Building2 size={21} className="text-[#02167f]" />
      )}
    </div>
  );
}

function ActionLink({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-[#02167f]"
    >
      {icon}
    </Link>
  );
}
