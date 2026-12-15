"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Globe,
  Mail,
  Phone,
  CalendarDays,
  Handshake,
  Building2,
  ExternalLink,
  X,
  AlertTriangle,
  CheckCircle2,
  Clock,
} from "lucide-react";

import {
  useSponsors,
  useSponsorStoreReady,
  deleteSponsor,
  updateSponsorStatus,
} from "@/lib/stores/sponsor-store";

import type { SponsorStatus } from "@/lib/types/sponsor";

const statusStyles: Record<SponsorStatus, string> = {
  Active: "bg-green-50 text-green-700",
  Pending: "bg-amber-50 text-amber-700",
  Expired: "bg-gray-100 text-gray-600",
  Inactive: "bg-red-50 text-red-700",
};

interface SponsorDetailsClientProps {
  sponsorId: string;
}

export default function SponsorDetailsClient({
  sponsorId,
}: SponsorDetailsClientProps) {
  const router = useRouter();

  const sponsors = useSponsors();
  const ready = useSponsorStoreReady();

  const [showDelete, setShowDelete] = useState(false);
  const [showStatus, setShowStatus] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<SponsorStatus>("Active");
  const [error, setError] = useState("");

  const sponsor = sponsors.find((item) => item.id === sponsorId);

  async function handleDelete() {
    if (!sponsor) return;

    const result = await deleteSponsor(sponsor.id);

    if (!result.success) {
      setError(result.message);
      setShowDelete(false);
      return;
    }

    router.push("/admin/sponsors");
  }

  async function handleStatusUpdate() {
    if (!sponsor) return;

    const result = await updateSponsorStatus(sponsor.id, selectedStatus);

    if (!result.success) {
      setError(result.message);
      setShowStatus(false);
      return;
    }

    setShowStatus(false);
  }

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f]/20 border-t-[#02167f]" />
      </div>
    );
  }

  if (!sponsor) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
        <h2 className="text-xl font-bold text-gray-900">Sponsor Not Found</h2>
        <p className="mt-2 text-sm text-gray-500">
          This sponsor may have been deleted or does not exist.
        </p>
        <Link
          href="/admin/sponsors"
          className="mt-5 inline-flex rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white"
        >
          Back to Sponsors
        </Link>
      </div>
    );
  }

  const formatMoney = (amount?: number) => {
    if (amount === undefined) return "Not specified";

    return new Intl.NumberFormat("en-GH", {
      style: "currency",
      currency: sponsor.currency,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    if (!date) return "Not specified";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const isExpired = new Date(`${sponsor.contractEnd}T23:59:59`) < new Date();

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      {/* Header */}
      <div>
        <Link
          href="/admin/sponsors"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#02167f]"
        >
          <ArrowLeft size={16} />
          Back to Sponsors
        </Link>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">
                {sponsor.name}
              </h1>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[sponsor.status]}`}
              >
                {sponsor.status}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              {sponsor.category} · {sponsor.id}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                setSelectedStatus(sponsor.status);
                setShowStatus(true);
              }}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Change Status
            </button>

            <Link
              href={`/admin/sponsors/${sponsor.id}/edit`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#02167f]/90"
            >
              <Pencil size={16} />
              Edit Sponsor
            </Link>

            <button
              onClick={() => setShowDelete(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Sponsor Overview */}
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border border-gray-100 bg-gray-50">
            {sponsor.logoUrl ? (
              <img
                src={sponsor.logoUrl}
                alt={`${sponsor.name} logo`}
                className="h-full w-full object-contain p-3"
              />
            ) : (
              <Building2 size={40} className="text-gray-300" />
            )}
          </div>

          <h2 className="mt-4 text-lg font-bold text-gray-900">
            {sponsor.name}
          </h2>
          <p className="mt-1 text-sm text-gray-500">{sponsor.category}</p>

          {sponsor.websiteUrl && (
            <a
              href={sponsor.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#02167f] hover:underline"
            >
              Visit Website
              <ExternalLink size={14} />
            </a>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-gray-900">
            Sponsorship Overview
          </h2>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Sponsorship Value</p>
              <p className="mt-2 text-2xl font-bold text-[#02167f]">
                {formatMoney(sponsor.sponsorshipAmount)}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Agreement Status</p>
              <div className="mt-2 flex items-center gap-2">
                {isExpired ? (
                  <AlertTriangle size={18} className="text-amber-500" />
                ) : sponsor.status === "Active" ? (
                  <CheckCircle2 size={18} className="text-green-600" />
                ) : (
                  <Clock size={18} className="text-gray-500" />
                )}
                <span className="font-semibold text-gray-900">
                  {isExpired && sponsor.status === "Active"
                    ? "Past end date"
                    : sponsor.status}
                </span>
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-500">Start Date</p>
              <p className="mt-2 font-semibold text-gray-900">
                {formatDate(sponsor.contractStart)}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">End Date</p>
              <p className="mt-2 font-semibold text-gray-900">
                {formatDate(sponsor.contractEnd ?? "")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-bold text-gray-900">Contact Information</h2>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-[#02167f]/5 p-3 text-[#02167f]">
              <Building2 size={19} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Contact Person</p>
              <p className="mt-1 font-semibold text-gray-900">
                {sponsor.contactPerson || "Not provided"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-[#02167f]/5 p-3 text-[#02167f]">
              <Mail size={19} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Email Address</p>
              {sponsor.email ? (
                <a
                  href={`mailto:${sponsor.email}`}
                  className="mt-1 block break-all font-semibold text-[#02167f] hover:underline"
                >
                  {sponsor.email}
                </a>
              ) : (
                <p className="mt-1 font-semibold text-gray-900">Not provided</p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-[#02167f]/5 p-3 text-[#02167f]">
              <Phone size={19} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Phone Number</p>
              {sponsor.phone ? (
                <a
                  href={`tel:${sponsor.phone}`}
                  className="mt-1 block font-semibold text-[#02167f] hover:underline"
                >
                  {sponsor.phone}
                </a>
              ) : (
                <p className="mt-1 font-semibold text-gray-900">Not provided</p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-[#02167f]/5 p-3 text-[#02167f]">
              <Globe size={19} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Website</p>
              <p className="mt-1 break-all font-semibold text-gray-900">
                {sponsor.websiteUrl || "Not provided"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#ffd014]/20 p-3 text-[#02167f]">
            <Handshake size={21} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Sponsorship Benefits
            </h2>
            <p className="text-sm text-gray-500">
              Benefits and commitments included in the agreement.
            </p>
          </div>
        </div>

        {sponsor.benefits?.length ? (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {sponsor.benefits.map((benefit, index) => (
              <li
                key={`${benefit}-${index}`}
                className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 text-sm font-medium text-gray-700"
              >
                <CheckCircle2 size={17} className="shrink-0 text-green-600" />
                {benefit}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-5 text-sm text-gray-500">
            No sponsorship benefits have been recorded.
          </p>
        )}
      </section>

      {/* Description */}
      {sponsor.description && (
        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold text-gray-900">
            Additional Information
          </h2>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600">
            {sponsor.description}
          </p>
        </section>
      )}

      {/* Delete Confirmation */}
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-900">
              Delete Sponsor?
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <strong className="text-gray-900">{sponsor.name}</strong>? This
              action cannot be undone.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setShowDelete(false)}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete Sponsor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Confirmation */}
      {showStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Change Sponsor Status
              </h3>
              <button
                onClick={() => setShowStatus(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={19} />
              </button>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Select the new status for {sponsor.name}.
            </p>

            <select
              value={selectedStatus}
              onChange={(e) =>
                setSelectedStatus(e.target.value as SponsorStatus)
              }
              className="mt-5 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#02167f]"
            >
              {(
                ["Active", "Pending", "Expired", "Inactive"] as SponsorStatus[]
              ).map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setShowStatus(false)}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusUpdate}
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#02167f]/90"
              >
                Save Status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
