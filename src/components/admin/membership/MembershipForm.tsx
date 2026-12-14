"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  UserRound,
  CreditCard,
  CalendarDays,
} from "lucide-react";
import type {
  Membership,
  MembershipCategory,
  MembershipStatus,
  MembershipPaymentStatus,
} from "@/lib/types/membership";
import { addMembership, updateMembership } from "@/lib/stores/membership-store";

interface MembershipFormProps {
  membership?: Membership;
  mode: "create" | "edit";
}

const categories: MembershipCategory[] = [
  "Adult",
  "Youth",
  "Junior",
  "Family",
  "Corporate",
  "Lifetime",
];

const statuses: MembershipStatus[] = [
  "Active",
  "Pending",
  "Expired",
  "Suspended",
  "Cancelled",
];

const paymentStatuses: MembershipPaymentStatus[] = [
  "Paid",
  "Pending",
  "Overdue",
  "Waived",
];

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

function formatDateForInput(date?: string | null): string {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  // Preserve the calendar date from the database value.
  return date.slice(0, 10);
}

export default function MembershipForm({
  membership,
  mode,
}: MembershipFormProps) {
  const router = useRouter();

  const [form, setForm] = useState({
    firstName: membership?.firstName ?? "",
    lastName: membership?.lastName ?? "",
    dateOfBirth: formatDateForInput(membership?.dateOfBirth),
    gender: membership?.gender ?? "Male",
    email: membership?.email ?? "",
    phone: membership?.phone ?? "",
    address: membership?.address ?? "",
    city: membership?.city ?? "",
    region: membership?.region ?? "",
    category: membership?.category ?? "Adult",
    status: membership?.status ?? "Pending",
    paymentStatus: membership?.paymentStatus ?? "Pending",
    membershipFee: membership?.membershipFee ?? 150,
    amountPaid: membership?.amountPaid ?? 0,
    startDate:
      formatDateForInput(membership?.startDate) ||
      new Date().toISOString().split("T")[0],
    expiryDate: formatDateForInput(membership?.expiryDate),
    photoUrl: membership?.photoUrl ?? "",
    notes: membership?.notes ?? "",
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateField(name: string, value: string | number) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("Please enter the member's first and last name.");
      return;
    }

    if (!form.email.trim() || !form.phone.trim()) {
      setError("Email and phone number are required.");
      return;
    }

    if (form.membershipFee < 0 || form.amountPaid < 0) {
      setError("Membership amounts cannot be negative.");
      return;
    }

    if (form.amountPaid > form.membershipFee) {
      setError("Amount paid cannot exceed the membership fee.");
      return;
    }

    if (!form.startDate || !form.expiryDate) {
      setError("Please provide the membership start and expiry dates.");
      return;
    }

    if (form.expiryDate < form.startDate) {
      setError("Expiry date cannot be earlier than the start date.");
      return;
    }

    setSaving(true);

    const payload = {
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      membershipFee: Number(form.membershipFee),
      amountPaid: Number(form.amountPaid),
      gender: form.gender as "Male" | "Female" | "Other",
      category: form.category as MembershipCategory,
      status: form.status as MembershipStatus,
      paymentStatus: form.paymentStatus as MembershipPaymentStatus,
    };

    const result =
      mode === "edit" && membership
        ? await updateMembership(membership.id, payload)
        : await addMembership(payload);

    if (!result.success) {
      setError(result.message);
      setSaving(false);
      return;
    }

    router.push("/admin/membership");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/membership"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-[#02167f]"
        >
          <ArrowLeft size={17} />
          Back to Membership
        </Link>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#02167f]/90 disabled:opacity-60"
        >
          <Save size={17} />
          {saving
            ? "Saving..."
            : mode === "create"
              ? "Add Member"
              : "Save Changes"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Personal Information */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-[#02167f]/10 p-3 text-[#02167f]">
            <UserRound size={20} />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Personal Information</h2>
            <p className="text-sm text-gray-500">Member&apos;s basic details</p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>First Name *</label>
            <input
              className={inputClass}
              value={form.firstName}
              onChange={(e) => updateField("firstName", e.target.value)}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Last Name *</label>
            <input
              className={inputClass}
              value={form.lastName}
              onChange={(e) => updateField("lastName", e.target.value)}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Date of Birth</label>
            <input
              type="date"
              className={inputClass}
              value={form.dateOfBirth}
              onChange={(e) => updateField("dateOfBirth", e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>Gender</label>
            <select
              className={inputClass}
              value={form.gender}
              onChange={(e) => updateField("gender", e.target.value)}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="mb-6 font-bold text-gray-900">Contact Information</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Email Address *</label>
            <input
              type="email"
              className={inputClass}
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Phone Number *</label>
            <input
              type="tel"
              className={inputClass}
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Residential Address</label>
            <input
              className={inputClass}
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>City / Town</label>
            <input
              className={inputClass}
              value={form.city}
              onChange={(e) => updateField("city", e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>Region</label>
            <input
              className={inputClass}
              value={form.region}
              onChange={(e) => updateField("region", e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Membership Details */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-[#ffd014]/20 p-3 text-[#02167f]">
            <CalendarDays size={20} />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Membership Details</h2>
            <p className="text-sm text-gray-500">
              Category and membership period
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Membership Category</label>
            <select
              className={inputClass}
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Membership Status</label>
            <select
              className={inputClass}
              value={form.status}
              onChange={(e) => updateField("status", e.target.value)}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Start Date *</label>
            <input
              type="date"
              className={inputClass}
              value={form.startDate}
              onChange={(e) => updateField("startDate", e.target.value)}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Expiry Date *</label>
            <input
              type="date"
              className={inputClass}
              value={form.expiryDate}
              onChange={(e) => updateField("expiryDate", e.target.value)}
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Profile Photo URL</label>
            <input
              type="url"
              className={inputClass}
              placeholder="https://example.com/photo.jpg"
              value={form.photoUrl}
              onChange={(e) => updateField("photoUrl", e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Payment Information */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-green-700">
            <CreditCard size={20} />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Payment Information</h2>
            <p className="text-sm text-gray-500">
              Membership fees and payments (GHS)
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Membership Fee (GHS)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className={inputClass}
              value={form.membershipFee}
              onChange={(e) =>
                updateField("membershipFee", Number(e.target.value))
              }
            />
          </div>

          <div>
            <label className={labelClass}>Amount Paid (GHS)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className={inputClass}
              value={form.amountPaid}
              onChange={(e) =>
                updateField("amountPaid", Number(e.target.value))
              }
            />
          </div>

          <div>
            <label className={labelClass}>Payment Status</label>
            <select
              className={inputClass}
              value={form.paymentStatus}
              onChange={(e) => updateField("paymentStatus", e.target.value)}
            >
              {paymentStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Notes */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 font-bold text-gray-900">Additional Notes</h2>
        <textarea
          rows={4}
          className={inputClass}
          placeholder="Add any additional information about this member..."
          value={form.notes}
          onChange={(e) => updateField("notes", e.target.value)}
        />
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#02167f]/90 disabled:opacity-60"
        >
          <Save size={17} />
          {saving
            ? "Saving..."
            : mode === "create"
              ? "Add Member"
              : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
