"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Ticket,
  CheckCircle2,
  Clock,
  AlertCircle,
  Pencil,
  Eye,
  Trash2,
  Download,
  CalendarDays,
  MapPin,
  X,
  Users,
} from "lucide-react";

import {
  useTickets,
  useTicketStoreReady,
  deleteTicket,
} from "@/lib/stores/ticket-store";

import type {
  Ticket as TicketType,
  TicketCategory,
  TicketStatus,
} from "@/lib/types/ticket";

const categories: TicketCategory[] = [
  "Match Day",
  "Season Pass",
  "VIP Hospitality",
  "Away Travel",
  "Community",
  "Youth",
];

const statusStyles: Record<TicketStatus, string> = {
  Available: "bg-green-50 text-green-700",
  "Low Stock": "bg-amber-50 text-amber-700",
  "Sold Out": "bg-red-50 text-red-700",
  Closed: "bg-gray-100 text-gray-600",
};

function formatMoney(amount: number | undefined, currency: "GHS" | "USD") {
  if (amount === undefined) return "Not specified";

  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date: string) {
  if (!date) return "Not specified";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function exportTickets(tickets: TicketType[]) {
  const headers = [
    "Ticket ID",
    "Title",
    "Category",
    "Status",
    "Fixture",
    "Venue",
    "Match Date",
    "Price",
    "Currency",
    "Quantity",
    "Sold",
    "Sales End",
  ];

  const rows = tickets.map((ticket) => [
    ticket.id,
    ticket.title,
    ticket.category,
    ticket.status,
    ticket.fixture ?? "",
    ticket.venue ?? "",
    ticket.matchDate,
    ticket.price ?? "",
    ticket.currency,
    ticket.quantity ?? "",
    ticket.sold ?? "",
    ticket.salesEnd ?? "",
  ]);

  const escapeCsv = (value: string | number) =>
    `"${String(value).replace(/"/g, '""')}"`;

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "sankara-tickets.csv";
  link.click();

  URL.revokeObjectURL(url);
}

export default function TicketsPage() {
  const tickets = useTickets();
  const ready = useTicketStoreReady();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deleteTarget, setDeleteTarget] = useState<TicketType | null>(null);
  const [error, setError] = useState("");

  const stats = useMemo(() => {
    const available = tickets.filter((t) => t.status === "Available").length;
    const lowStock = tickets.filter((t) => t.status === "Low Stock").length;
    const soldOut = tickets.filter((t) => t.status === "Sold Out").length;

    const totalSold = tickets.reduce((sum, t) => sum + (t.sold ?? 0), 0);

    const revenue = tickets.reduce(
      (sum, t) => sum + (t.price ?? 0) * (t.sold ?? 0),
      0,
    );

    return {
      total: tickets.length,
      available,
      lowStock,
      soldOut,
      totalSold,
      revenue,
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const matchesSearch =
        !query ||
        ticket.title.toLowerCase().includes(query) ||
        ticket.category.toLowerCase().includes(query) ||
        ticket.fixture?.toLowerCase().includes(query) ||
        ticket.venue?.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "All" || ticket.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" || ticket.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [tickets, search, categoryFilter, statusFilter]);

  function handleDelete() {
    if (!deleteTarget) return;

    const result = deleteTicket(deleteTarget.id);

    if (!result.success) {
      setError(result.message);
      setDeleteTarget(null);
      return;
    }

    setDeleteTarget(null);
    setError("");
  }

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f]/20 border-t-[#02167f]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tickets</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage match tickets, pricing, inventory and sales.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => exportTickets(filteredTickets)}
            disabled={filteredTickets.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} />
            Export CSV
          </button>

          <Link
            href="/admin/tickets/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#02167f]/90"
          >
            <Plus size={18} />
            Add Ticket
          </Link>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Total Tickets</p>
            <div className="rounded-xl bg-[#02167f]/5 p-3 text-[#02167f]">
              <Ticket size={20} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">{stats.total}</p>
          <p className="mt-1 text-xs text-gray-500">All ticket listings</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Available</p>
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {stats.available}
          </p>
          <p className="mt-1 text-xs text-gray-500">Currently on sale</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Low Stock</p>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Clock size={20} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {stats.lowStock}
          </p>
          <p className="mt-1 text-xs text-gray-500">Running low on inventory</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Sold Out</p>
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <AlertCircle size={20} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {stats.soldOut}
          </p>
          <p className="mt-1 text-xs text-gray-500">Fully allocated</p>
        </div>
      </section>

      {/* Revenue Summary */}
      <section className="rounded-2xl bg-[#02167f] p-6 text-white sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-white/70">
              Recorded Ticket Revenue
            </p>
            <p className="mt-2 text-3xl font-bold">
              {formatMoney(stats.revenue, "GHS")}
            </p>
            <p className="mt-2 text-xs text-white/60">
              Based on recorded sales. Amounts in different currencies are not
              converted.
            </p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <Users size={27} />
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_220px_180px]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tickets, fixtures or venues..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#02167f]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#02167f]"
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
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#02167f]"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Sold Out">Sold Out</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
          <p>
            Showing{" "}
            <strong className="text-gray-900">{filteredTickets.length}</strong>{" "}
            of <strong className="text-gray-900">{tickets.length}</strong>{" "}
            tickets
          </p>

          {(search || categoryFilter !== "All" || statusFilter !== "All") && (
            <button
              onClick={() => {
                setSearch("");
                setCategoryFilter("All");
                setStatusFilter("All");
              }}
              className="font-semibold text-[#02167f] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Ticket Cards */}
      {filteredTickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <Ticket size={42} className="mx-auto text-gray-300" />
          <h3 className="mt-4 text-lg font-bold text-gray-900">
            No tickets found
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Try adjusting your search or add a new ticket.
          </p>
          <Link
            href="/admin/tickets/new"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white"
          >
            <Plus size={17} />
            Add Ticket
          </Link>
        </div>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredTickets.map((ticket) => {
            const remaining = Math.max(
              (ticket.quantity ?? 0) - (ticket.sold ?? 0),
              0,
            );

            return (
              <article
                key={ticket.id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:border-[#02167f]/30 hover:shadow-md"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                      <Ticket size={26} className="text-[#02167f]" />
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[ticket.status]}`}
                    >
                      {ticket.status}
                    </span>
                  </div>

                  <h3 className="mt-5 truncate text-lg font-bold text-gray-900">
                    {ticket.title}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {ticket.category}
                  </p>

                  <div className="mt-5 border-t border-gray-100 pt-5">
                    <p className="text-xs text-gray-500">Ticket Price</p>
                    <p className="mt-1 text-xl font-bold text-[#02167f]">
                      {formatMoney(ticket.price, ticket.currency)}
                    </p>
                  </div>

                  <div className="mt-5 space-y-3">
                    {ticket.fixture && (
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-gray-500">Fixture</span>
                        <span className="truncate font-medium text-gray-800">
                          {ticket.fixture}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-1.5 text-gray-500">
                        <CalendarDays size={14} />
                        Match date
                      </span>
                      <span className="font-medium text-gray-800">
                        {formatDate(ticket.matchDate)}
                      </span>
                    </div>

                    {ticket.venue && (
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="flex items-center gap-1.5 text-gray-500">
                          <MapPin size={14} />
                          Venue
                        </span>
                        <span className="truncate font-medium text-gray-800">
                          {ticket.venue}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-gray-500">Remaining</span>
                      <span className="font-medium text-gray-800">
                        {remaining} / {ticket.quantity ?? 0}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/70 px-5 py-3">
                  <Link
                    href={`/admin/tickets/${ticket.id}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-[#02167f]"
                  >
                    <Eye size={16} />
                    View
                  </Link>

                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/tickets/${ticket.id}/edit`}
                      aria-label={`Edit ${ticket.title}`}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-[#02167f]/5 hover:text-[#02167f]"
                    >
                      <Pencil size={16} />
                    </Link>

                    <button
                      onClick={() => setDeleteTarget(ticket)}
                      aria-label={`Delete ${ticket.title}`}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Delete Confirmation Popup */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-900">
              Delete Ticket?
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <strong className="text-gray-900">{deleteTarget.title}</strong>?
              This action cannot be undone.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Delete Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
