"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Building2,
  MapPin,
  Mail,
  Phone,
  Globe,
  ShieldCheck,
  Clock,
  AlertCircle,
  User,
  X,
  CheckCircle2,
  Check,
} from "lucide-react";

import {
  useClubs,
  useClubStoreReady,
  deleteClub,
  updateClub,
} from "@/lib/stores/club-store";

import type { ClubVerificationStatus } from "@/lib/types/club";

const verificationStatuses: {
  value: ClubVerificationStatus;
  description: string;
  icon: typeof ShieldCheck;
}[] = [
  {
    value: "Verified",
    description: "This club has been reviewed and approved.",
    icon: ShieldCheck,
  },
  {
    value: "Pending",
    description: "This club is awaiting verification.",
    icon: Clock,
  },
  {
    value: "Unverified",
    description: "This club has not yet been verified.",
    icon: AlertCircle,
  },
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
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${styles[status]}`}
    >
      <Icon size={14} />
      {status}
    </span>
  );
}

interface ClubDetailsClientProps {
  clubId: string;
}

export default function ClubDetailsClient({ clubId }: ClubDetailsClientProps) {
  const router = useRouter();
  const clubs = useClubs();
  const isReady = useClubStoreReady();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteFeedback, setDeleteFeedback] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSavingStatus, setIsSavingStatus] = useState(false);
  const club = clubs.find((item) => item.id === clubId);

  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] =
    useState<ClubVerificationStatus>("Pending");
  const [statusFeedback, setStatusFeedback] = useState("");

  function openStatusModal() {
    if (!club) return;

    setSelectedStatus(club.verificationStatus);
    setStatusFeedback("");
    setStatusModalOpen(true);
  }

  async function handleSaveStatus() {
    if (!club || isSavingStatus) return;

    setIsSavingStatus(true);
    setStatusFeedback("");

    try {
      const result = await updateClub(club.id, {
        verificationStatus: selectedStatus,
      });

      if (!result.success) {
        setStatusFeedback(result.message);
        return;
      }

      setStatusModalOpen(false);
      setStatusFeedback("Club verification status updated successfully.");

      window.setTimeout(() => {
        setStatusFeedback("");
      }, 3500);
    } catch (error) {
      console.error("Failed to update club status:", error);
      setStatusFeedback("Unable to update club status. Please try again.");
    } finally {
      setIsSavingStatus(false);
    }
  }

  async function handleDelete() {
    if (!club || isDeleting) return;

    setIsDeleting(true);
    setDeleteFeedback("");

    try {
      const result = await deleteClub(club.id);

      if (!result.success) {
        setDeleteFeedback(result.message);
        return;
      }

      setDeleteModalOpen(false);
      router.push("/admin/clubs");
    } catch (error) {
      console.error("Failed to delete club:", error);
      setDeleteFeedback("Unable to delete club. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  if (!isReady) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-slate-500">Loading club details...</p>
      </div>
    );
  }

  if (!club) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
        <Building2 size={40} className="mx-auto text-slate-300" />
        <h2 className="mt-4 text-xl font-bold text-slate-900">
          Club not found
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          This club may have been deleted or the link is incorrect.
        </p>
        <Link
          href="/admin/clubs"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-bold text-white"
        >
          <ArrowLeft size={16} />
          Back to Clubs
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/admin/clubs"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#02167f]"
      >
        <ArrowLeft size={16} />
        Back to Club Directory
      </Link>

      {/* Success message */}
      {statusFeedback && !statusModalOpen && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
          <CheckCircle2 size={18} />
          {statusFeedback}
        </div>
      )}

      {/* Club header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 p-2">
              {club.crestUrl ? (
                <img
                  src={club.crestUrl}
                  alt={`${club.name} crest`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Building2 size={34} className="text-[#02167f]" />
              )}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {club.shortName} · {club.id}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-[#02167f]">
                {club.name}
              </h1>
              <p className="mt-1 text-sm text-slate-500">{club.category}</p>
              <div className="mt-3">
                <VerificationBadge status={club.verificationStatus} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href={`/admin/clubs/${club.id}/edit`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#02167f] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-900 sm:flex-none"
            >
              <Pencil size={16} />
              Edit Club
            </Link>

            <button
              type="button"
              onClick={openStatusModal}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#02167f] px-4 py-2.5 text-sm font-bold text-[#02167f] transition hover:bg-blue-50 sm:flex-none"
            >
              <ShieldCheck size={16} />
              Change Status
            </button>

            <button
              type="button"
              onClick={() => {
                setDeleteFeedback("");
                setDeleteModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50"
            >
              <Trash2 size={16} />
              <span className="hidden sm:inline">Delete</span>
            </button>
          </div>
        </div>
      </section>

      {/* Details */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-bold text-slate-900">Club Information</h2>
          </div>

          <div className="divide-y divide-slate-100 px-5">
            <DetailRow
              label="Club Name"
              value={club.name}
              icon={<Building2 size={17} />}
            />
            <DetailRow label="Short Name" value={club.shortName} />
            <DetailRow label="Category" value={club.category} />
            <DetailRow
              label="Town / City"
              value={club.location}
              icon={<MapPin size={17} />}
            />
            <DetailRow label="Region" value={club.region} />
            <DetailRow label="Verification" value={club.verificationStatus} />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-bold text-slate-900">Contact Information</h2>
          </div>

          <div className="divide-y divide-slate-100 px-5">
            <DetailRow
              label="Contact Person"
              value={club.contactPerson || "Not provided"}
              icon={<User size={17} />}
            />
            <DetailRow
              label="Phone Number"
              value={club.phone || "Not provided"}
              icon={<Phone size={17} />}
            />
            <DetailRow
              label="Email Address"
              value={club.email || "Not provided"}
              icon={<Mail size={17} />}
            />
            <DetailRow
              label="Website"
              value={club.website || "Not provided"}
              icon={<Globe size={17} />}
            />
          </div>
        </section>
      </div>

      {/* Registration status information */}
      <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 text-[#02167f]" size={20} />
          <div>
            <h3 className="font-bold text-slate-900">
              Club registration status
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {club.verificationStatus === "Verified"
                ? "This club is marked as verified in the directory."
                : club.verificationStatus === "Pending"
                  ? "This club is awaiting verification. Review its details before approving it."
                  : "This club has not yet been verified. Its registration details should be checked."}
            </p>
          </div>
        </div>
      </div>

      {/* Change Status Modal */}
      {statusModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setStatusModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="status-modal-title"
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2
                  id="status-modal-title"
                  className="text-lg font-extrabold text-[#02167f]"
                >
                  Change Club Status
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Update the verification status of this club.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStatusModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal content */}
            <div className="space-y-3 px-6 py-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Select verification status
              </p>

              {verificationStatuses.map((status) => {
                const Icon = status.icon;
                const isSelected = selectedStatus === status.value;

                return (
                  <button
                    key={status.value}
                    type="button"
                    onClick={() => setSelectedStatus(status.value)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? "border-[#02167f] bg-blue-50 ring-1 ring-[#02167f]"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isSelected
                          ? "bg-[#02167f] text-[#ffd014]"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <Icon size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900">
                        {status.value}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {status.description}
                      </p>
                    </div>

                    <div
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? "border-[#02167f] bg-[#02167f] text-[#ffd014]"
                          : "border-slate-300"
                      }`}
                    >
                      {isSelected && <Check size={13} />}
                    </div>
                  </button>
                );
              })}

              {statusFeedback && statusModalOpen && (
                <p className="text-sm text-red-600">{statusFeedback}</p>
              )}
            </div>

            {/* Modal footer */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setStatusModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveStatus}
                disabled={
                  isSavingStatus || selectedStatus === club.verificationStatus
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCircle2 size={16} />
                {isSavingStatus ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setDeleteModalOpen(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <h2
                id="delete-modal-title"
                className="text-lg font-extrabold text-slate-900"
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
            <div className="px-6 py-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <Trash2 size={30} />
              </div>

              <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                Are you sure?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                You are about to delete{" "}
                <span className="font-bold text-slate-800">{club.name}</span>{" "}
                from the club directory.
              </p>

              <p className="mt-2 text-xs text-red-600">
                This action cannot be undone.
              </p>

              {deleteFeedback && (
                <p className="mt-4 text-sm text-red-600">{deleteFeedback}</p>
              )}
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
                disabled={isDeleting}
                onClick={handleDelete}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
              >
                <Trash2 size={16} />
                {isDeleting ? "Deleting..." : "Yes, Delete Club"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 py-4">
      <div className="mt-0.5 text-slate-400">
        {icon ?? <span className="block h-4 w-4" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-700">
          {value}
        </p>
      </div>
    </div>
  );
}
