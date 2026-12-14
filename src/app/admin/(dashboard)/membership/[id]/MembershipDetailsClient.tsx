"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  X,
} from "lucide-react";

import {
  useMemberships,
  useMembershipStoreReady,
  deleteMembership,
  renewMembership,
  activateMembership,
  suspendMembership,
} from "@/lib/stores/membership-store";

import type {
  Membership,
  MembershipStatus,
  MembershipPaymentStatus,
} from "@/lib/types/membership";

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

function formatDate(date?: string | null) {
  if (!date || date === "null" || date.trim() === "") {
    return "Not provided";
  }

  const parsedDate = new Date(date.includes("T") ? date : `${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not provided";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ConfirmPopup({
  title,
  message,
  confirmLabel,
  danger,
  onConfirm,
  onClose,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div
          className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${danger ? "bg-red-50 text-red-600" : "bg-[#ffd014]/20 text-[#02167f]"}`}
        >
          <AlertCircle size={23} />
        </div>

        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-gray-500">{message}</p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white ${danger ? "bg-red-600 hover:bg-red-700" : "bg-[#02167f] hover:bg-[#02167f]/90"}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-gray-800">
        {icon && <span className="text-gray-400">{icon}</span>}
        <span>{value}</span>
      </div>
    </div>
  );
}

interface MembershipDetailsClientProps {
  membershipId: string;
}

export default function MembershipDetailsClient({
  membershipId,
}: MembershipDetailsClientProps) {
  const router = useRouter();
  const id = membershipId;

  const memberships = useMemberships();
  const ready = useMembershipStoreReady();

  const [popup, setPopup] = useState<
    "delete" | "suspend" | "activate" | "renew" | null
  >(null);

  const membership = memberships.find((member) => member.id === id);

  if (!ready) {
    return <p className="text-sm text-gray-500">Loading member details...</p>;
  }

  if (!membership) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <h2 className="text-lg font-bold text-gray-900">Member not found</h2>
        <Link
          href="/admin/membership"
          className="mt-5 inline-flex rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white"
        >
          Back to Membership
        </Link>
      </div>
    );
  }

  const remaining = Math.max(
    0,
    membership.membershipFee - membership.amountPaid,
  );

  async function handleConfirm() {
    if (!popup) return;

    let result;

    switch (popup) {
      case "delete":
        result = await deleteMembership(id);
        break;

      case "suspend":
        result = await suspendMembership(id);
        break;

      case "activate":
        result = await activateMembership(id);
        break;

      case "renew":
        result = await renewMembership(id);
        break;
    }

    if (!result.success) {
      window.alert(result.message || "The membership action failed.");
      return;
    }

    setPopup(null);

    if (popup === "delete") {
      router.push("/admin/membership");
      router.refresh();
    }
  }

  const popupDetails = {
    delete: {
      title: "Delete Membership",
      message: `Are you sure you want to delete ${membership.firstName} ${membership.lastName}'s membership record? This action cannot be undone.`,
      confirmLabel: "Delete Member",
      danger: true,
    },
    suspend: {
      title: "Suspend Membership",
      message: "This member's membership will be marked as suspended.",
      confirmLabel: "Suspend Member",
      danger: true,
    },
    activate: {
      title: "Activate Membership",
      message: "This member's membership will be marked as active.",
      confirmLabel: "Activate Member",
      danger: false,
    },
    renew: {
      title: "Renew Membership",
      message: "This will start a new 12-month membership period from today.",
      confirmLabel: "Renew Membership",
      danger: false,
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/membership"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-[#02167f]"
        >
          <ArrowLeft size={17} />
          Back to Membership
        </Link>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/admin/membership/${id}/edit`}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Pencil size={16} />
            Edit
          </Link>

          <button
            onClick={() => setPopup("renew")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#ffd014] px-4 py-2.5 text-sm font-bold text-[#02167f] hover:bg-[#f2c500]"
          >
            <RefreshCw size={16} />
            Renew
          </button>

          <button
            onClick={() => setPopup("delete")}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>

      {/* Member Header */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#02167f]/10 text-2xl font-bold text-[#02167f]">
            {membership.photoUrl ? (
              <img
                src={membership.photoUrl}
                alt={`${membership.firstName} ${membership.lastName}`}
                className="h-full w-full object-cover"
              />
            ) : (
              `${membership.firstName.charAt(0)}${membership.lastName.charAt(0)}`
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">
                {membership.firstName} {membership.lastName}
              </h1>
              <StatusBadge status={membership.status} />
            </div>

            <p className="mt-1 text-sm text-gray-500">
              Member ID: {membership.memberNumber}
            </p>

            <p className="mt-1 text-sm font-medium text-[#02167f]">
              {membership.category} Member
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {membership.status === "Suspended" ||
            membership.status === "Expired" ? (
              <button
                onClick={() => setPopup("activate")}
                className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
              >
                Activate
              </button>
            ) : membership.status === "Active" ? (
              <button
                onClick={() => setPopup("suspend")}
                className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                Suspend
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Personal Information */}
        <section className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="mb-6 flex items-center gap-3">
              <UserRound className="text-[#02167f]" size={20} />
              <h2 className="font-bold text-gray-900">Personal Information</h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <DetailItem label="First Name" value={membership.firstName} />
              <DetailItem label="Last Name" value={membership.lastName} />
              <DetailItem
                label="Date of Birth"
                value={formatDate(membership.dateOfBirth)}
              />
              <DetailItem
                label="Gender"
                value={membership.gender ?? "Not provided"}
              />
              <DetailItem
                label="Email"
                value={membership.email}
                icon={<Mail size={16} />}
              />
              <DetailItem
                label="Phone"
                value={membership.phone}
                icon={<Phone size={16} />}
              />
              <DetailItem
                label="Address"
                value={membership.address || "Not provided"}
                icon={<MapPin size={16} />}
              />
              <DetailItem
                label="City / Town"
                value={membership.city || "Not provided"}
              />
              <DetailItem
                label="Region"
                value={membership.region || "Not provided"}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="mb-6 flex items-center gap-3">
              <CalendarDays className="text-[#02167f]" size={20} />
              <h2 className="font-bold text-gray-900">
                Membership Information
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <DetailItem label="Category" value={membership.category} />
              <DetailItem
                label="Membership Status"
                value={membership.status}
                icon={<ShieldCheck size={16} />}
              />
              <DetailItem
                label="Start Date"
                value={formatDate(membership.startDate)}
              />
              <DetailItem
                label="Expiry Date"
                value={formatDate(membership.expiryDate)}
              />
              <DetailItem
                label="Registered On"
                value={formatDate(membership.createdAt.split("T")[0])}
              />
              <DetailItem
                label="Last Updated"
                value={formatDate(membership.updatedAt.split("T")[0])}
              />
            </div>
          </div>

          {membership.notes && (
            <div className="rounded-2xl border border-gray-200 bg-white p-6">
              <h2 className="mb-3 font-bold text-gray-900">Additional Notes</h2>
              <p className="text-sm leading-7 text-gray-600">
                {membership.notes}
              </p>
            </div>
          )}
        </section>

        {/* Payment Summary */}
        <aside className="space-y-6">
          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <CreditCard className="text-[#02167f]" size={20} />
              <h2 className="font-bold text-gray-900">Payment Summary</h2>
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-sm text-gray-500">Membership Fee</p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  GHS {membership.membershipFee.toFixed(2)}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Amount Paid</p>
                <p className="mt-1 text-xl font-bold text-green-700">
                  GHS {membership.amountPaid.toFixed(2)}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Outstanding Balance</p>
                <p className="mt-1 text-xl font-bold text-red-600">
                  GHS {remaining.toFixed(2)}
                </p>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="mb-2 text-sm text-gray-500">Payment Status</p>
                <PaymentBadge status={membership.paymentStatus} />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="mb-3 font-bold text-gray-900">Member Information</h2>
            <p className="text-sm leading-6 text-gray-500">
              This record is part of the Sankara Nationals FC membership
              register.
            </p>
            <p className="mt-4 text-xs text-gray-400">
              Record ID: {membership.id}
            </p>
          </section>
        </aside>
      </div>

      {popup && (
        <ConfirmPopup
          title={popupDetails[popup].title}
          message={popupDetails[popup].message}
          confirmLabel={popupDetails[popup].confirmLabel}
          danger={popupDetails[popup].danger}
          onConfirm={handleConfirm}
          onClose={() => setPopup(null)}
        />
      )}
    </div>
  );
}
