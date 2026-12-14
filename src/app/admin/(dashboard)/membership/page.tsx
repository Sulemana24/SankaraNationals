"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  Clock,
  AlertCircle,
  Plus,
  Search,
  Download,
  Eye,
  Pencil,
  Trash2,
  Filter,
  X,
  ChevronDown,
} from "lucide-react";

import {
  useMemberships,
  useMembershipStoreReady,
  deleteMembership,
} from "@/lib/stores/membership-store";

import type {
  Membership,
  MembershipCategory,
  MembershipStatus,
  MembershipPaymentStatus,
} from "@/lib/types/membership";

const inputClass =
  "rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#02167f]";

function formatDate(date?: string | null) {
  if (!date || date === "null" || date.trim() === "") {
    return "Not provided";
  }

  const datePart = date.slice(0, 10);
  const parsedDate = new Date(`${datePart}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not provided";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: MembershipStatus }) {
  const styles: Record<MembershipStatus, string> = {
    Active: "bg-green-50 text-green-700",
    Pending: "bg-amber-50 text-amber-700",
    Expired: "bg-gray-100 text-gray-600",
    Suspended: "bg-red-50 text-red-700",
    Cancelled: "bg-gray-100 text-gray-500",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function PaymentBadge({ status }: { status: MembershipPaymentStatus }) {
  const styles: Record<MembershipPaymentStatus, string> = {
    Paid: "bg-green-50 text-green-700",
    Pending: "bg-amber-50 text-amber-700",
    Overdue: "bg-red-50 text-red-700",
    Waived: "bg-blue-50 text-blue-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
  iconClass,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${iconClass}`}>{icon}</div>
      </div>
      <p className="mt-4 text-3xl font-bold text-gray-900">{value}</p>
      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );
}

function DeletePopup({
  member,
  onConfirm,
  onClose,
}: {
  member: Membership;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <Trash2 size={22} />
        </div>

        <h2 className="text-lg font-bold text-gray-900">Delete Member</h2>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Are you sure you want to delete{" "}
          <strong className="text-gray-800">
            {member.firstName} {member.lastName}
          </strong>
          ? This action cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            Delete Member
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MembershipPage() {
  const memberships = useMemberships();
  const ready = useMembershipStoreReady();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Membership | null>(null);

  const stats = useMemo(
    () => ({
      total: memberships.length,
      active: memberships.filter((member) => member.status === "Active").length,
      pending: memberships.filter((member) => member.status === "Pending")
        .length,
      expired: memberships.filter((member) => member.status === "Expired")
        .length,
    }),
    [memberships],
  );

  const filteredMembers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return memberships.filter((member) => {
      const matchesSearch =
        !query ||
        `${member.firstName} ${member.lastName}`
          .toLowerCase()
          .includes(query) ||
        member.email.toLowerCase().includes(query) ||
        member.phone.toLowerCase().includes(query) ||
        member.memberNumber.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || member.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All" || member.category === categoryFilter;

      const matchesPayment =
        paymentFilter === "All" || member.paymentStatus === paymentFilter;

      return (
        matchesSearch && matchesStatus && matchesCategory && matchesPayment
      );
    });
  }, [memberships, search, statusFilter, categoryFilter, paymentFilter]);

  function exportCSV() {
    const headers = [
      "Member Number",
      "First Name",
      "Last Name",
      "Email",
      "Phone",
      "Category",
      "Status",
      "Payment Status",
      "Membership Fee",
      "Amount Paid",
      "Start Date",
      "Expiry Date",
    ];

    const rows = filteredMembers.map((member) => [
      member.memberNumber,
      member.firstName,
      member.lastName,
      member.email,
      member.phone,
      member.category,
      member.status,
      member.paymentStatus,
      member.membershipFee,
      member.amountPaid,
      member.startDate,
      member.expiryDate,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "sankara-membership-register.csv";
    anchor.click();

    URL.revokeObjectURL(url);
  }

  function handleDelete() {
    if (!deleteTarget) return;

    deleteMembership(deleteTarget.id);
    setDeleteTarget(null);
  }

  if (!ready) {
    return (
      <div className="p-6 text-sm text-gray-500">Loading memberships...</div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Membership</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage club members, applications and renewals.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Download size={17} />
            Export CSV
          </button>

          <Link
            href="/admin/membership/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-bold text-white hover:bg-[#02167f]/90"
          >
            <Plus size={18} />
            Add Member
          </Link>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Members"
          value={stats.total}
          description="All membership records"
          icon={<Users size={20} />}
          iconClass="bg-blue-50 text-[#02167f]"
        />
        <StatCard
          title="Active Members"
          value={stats.active}
          description="Currently active"
          icon={<UserCheck size={20} />}
          iconClass="bg-green-50 text-green-700"
        />
        <StatCard
          title="Pending Applications"
          value={stats.pending}
          description="Awaiting approval"
          icon={<Clock size={20} />}
          iconClass="bg-amber-50 text-amber-700"
        />
        <StatCard
          title="Expired Memberships"
          value={stats.expired}
          description="Renewal required"
          icon={<AlertCircle size={20} />}
          iconClass="bg-red-50 text-red-600"
        />
      </div>

      {/* Directory */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-gray-900">Member Directory</h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredMembers.length} of {memberships.length} members
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative min-w-[220px] flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className={`${inputClass} w-full pl-10`}
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${
                showFilters
                  ? "border-[#02167f] bg-[#02167f]/5 text-[#02167f]"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Filter size={16} />
              Filters
              <ChevronDown size={15} />
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-3 border-b border-gray-100 bg-gray-50/70 p-5">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={inputClass}
            >
              <option value="All">All statuses</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Expired">Expired</option>
              <option value="Suspended">Suspended</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={inputClass}
            >
              <option value="All">All categories</option>
              <option value="Adult">Adult</option>
              <option value="Youth">Youth</option>
              <option value="Junior">Junior</option>
              <option value="Family">Family</option>
              <option value="Corporate">Corporate</option>
              <option value="Lifetime">Lifetime</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className={inputClass}
            >
              <option value="All">All payment statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
              <option value="Waived">Waived</option>
            </select>

            <button
              onClick={() => {
                setStatusFilter("All");
                setCategoryFilter("All");
                setPaymentFilter("All");
                setSearch("");
              }}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-red-600 hover:text-red-700"
            >
              <X size={15} />
              Clear filters
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Member</th>
                <th className="px-5 py-4 font-semibold">Member ID</th>
                <th className="px-5 py-4 font-semibold">Category</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Payment</th>
                <th className="px-5 py-4 font-semibold">Expiry Date</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredMembers.map((member) => (
                <tr key={member.id} className="transition hover:bg-gray-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#02167f]/10 text-xs font-bold text-[#02167f]">
                        {member.photoUrl ? (
                          <img
                            src={member.photoUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          `${member.firstName[0]}${member.lastName[0]}`
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {member.firstName} {member.lastName}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {member.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-gray-600">
                    {member.memberNumber}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {member.category}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={member.status} />
                  </td>

                  <td className="px-5 py-4">
                    <PaymentBadge status={member.paymentStatus} />
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {formatDate(member.expiryDate)}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <Link
                        href={`/admin/membership/${member.id}`}
                        title="View member"
                        className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-[#02167f]"
                      >
                        <Eye size={17} />
                      </Link>

                      <Link
                        href={`/admin/membership/${member.id}/edit`}
                        title="Edit member"
                        className="rounded-lg p-2 text-gray-500 hover:bg-amber-50 hover:text-amber-700"
                      >
                        <Pencil size={17} />
                      </Link>

                      <button
                        onClick={() => setDeleteTarget(member)}
                        title="Delete member"
                        className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <Users size={30} className="mx-auto text-gray-300" />
                    <p className="mt-3 font-semibold text-gray-700">
                      No members found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {deleteTarget && (
        <DeletePopup
          member={deleteTarget}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
