"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, Save, ShieldCheck } from "lucide-react";
import type {
  Club,
  ClubCategory,
  ClubVerificationStatus,
} from "@/lib/types/club";

type ClubFormValues = Omit<Club, "id">;

interface ClubFormProps {
  initialClub?: Club;
  onSubmit: (club: ClubFormValues) => void;
  submitLabel?: string;
}

const categories: ClubCategory[] = [
  "Premier League",
  "Division One",
  "Division Two",
  "Colts",
  "Academy",
  "Other",
];

const statuses: ClubVerificationStatus[] = [
  "Pending",
  "Verified",
  "Unverified",
];

const emptyClub: ClubFormValues = {
  name: "",
  shortName: "",
  crestUrl: "",
  location: "",
  region: "",
  category: "Division Two",
  verificationStatus: "Pending",
  contactPerson: "",
  phone: "",
  email: "",
  website: "",
};

export default function ClubForm({
  initialClub,
  onSubmit,
  submitLabel = "Register Club",
}: ClubFormProps) {
  const [form, setForm] = useState<ClubFormValues>(
    initialClub
      ? {
          ...emptyClub,
          ...initialClub,
        }
      : emptyClub,
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  function update<K extends keyof ClubFormValues>(
    field: K,
    value: ClubFormValues[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};

    if (!form.name.trim()) {
      nextErrors.name = "Club name is required.";
    }

    if (!form.shortName.trim()) {
      nextErrors.shortName = "Club abbreviation is required.";
    }

    if (!form.location.trim()) {
      nextErrors.location = "Location is required.";
    }

    if (!form.region.trim()) {
      nextErrors.region = "Region is required.";
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    onSubmit({
      ...form,
      name: form.name.trim(),
      shortName: form.shortName.trim().toUpperCase(),
      location: form.location.trim(),
      region: form.region.trim(),
      contactPerson: form.contactPerson?.trim(),
      phone: form.phone?.trim(),
      email: form.email?.trim(),
      website: form.website?.trim(),
      crestUrl: form.crestUrl?.trim(),
      updatedAt: new Date().toISOString(),
    });
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#02167f] focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic information */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <Building2 className="text-[#02167f]" size={20} />
            <div>
              <h2 className="font-bold text-slate-900">Club Information</h2>
              <p className="text-xs text-slate-500">
                Basic identity and classification.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Club Name *</label>
            <input
              className={inputClass}
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Yendi United FC"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Short Name *</label>
            <input
              className={inputClass}
              value={form.shortName}
              onChange={(e) => update("shortName", e.target.value)}
              placeholder="e.g. YUN"
              maxLength={8}
            />
            {errors.shortName && (
              <p className="mt-1 text-xs text-red-600">{errors.shortName}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Club Crest URL</label>
            <input
              className={inputClass}
              value={form.crestUrl ?? ""}
              onChange={(e) => update("crestUrl", e.target.value)}
              placeholder="https://example.com/club-crest.png"
            />
            <p className="mt-1 text-xs text-slate-400">
              Paste an image URL. File uploads can be added later.
            </p>
          </div>

          <div>
            <label className={labelClass}>Club Category *</label>
            <select
              className={inputClass}
              value={form.category}
              onChange={(e) =>
                update("category", e.target.value as ClubCategory)
              }
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {form.crestUrl && (
            <div className="sm:col-span-2">
              <p className={labelClass}>Crest Preview</p>
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2">
                <img
                  src={form.crestUrl}
                  alt="Club crest preview"
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Location */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-slate-900">Location</h2>
          <p className="mt-1 text-xs text-slate-500">
            Where the club is based.
          </p>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Town / City *</label>
            <input
              className={inputClass}
              value={form.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="e.g. Yendi"
            />
            {errors.location && (
              <p className="mt-1 text-xs text-red-600">{errors.location}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Region *</label>
            <input
              className={inputClass}
              value={form.region}
              onChange={(e) => update("region", e.target.value)}
              placeholder="e.g. Northern Region"
            />
            {errors.region && (
              <p className="mt-1 text-xs text-red-600">{errors.region}</p>
            )}
          </div>
        </div>
      </section>

      {/* Contact details */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-slate-900">Contact Information</h2>
          <p className="mt-1 text-xs text-slate-500">
            Optional club representative and contact details.
          </p>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Contact Person</label>
            <input
              className={inputClass}
              value={form.contactPerson ?? ""}
              onChange={(e) => update("contactPerson", e.target.value)}
              placeholder="Club secretary or representative"
            />
          </div>

          <div>
            <label className={labelClass}>Phone Number</label>
            <input
              className={inputClass}
              type="tel"
              value={form.phone ?? ""}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="+233..."
            />
          </div>

          <div>
            <label className={labelClass}>Email Address</label>
            <input
              className={inputClass}
              type="email"
              value={form.email ?? ""}
              onChange={(e) => update("email", e.target.value)}
              placeholder="club@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Website</label>
            <input
              className={inputClass}
              value={form.website ?? ""}
              onChange={(e) => update("website", e.target.value)}
              placeholder="https://example.com"
            />
          </div>
        </div>
      </section>

      {/* Verification */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-[#02167f]" size={20} />
            <div>
              <h2 className="font-bold text-slate-900">Club Verification</h2>
              <p className="text-xs text-slate-500">
                Set the club&apos;s registration verification status.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5">
          <label className={labelClass}>Verification Status</label>
          <select
            className={inputClass}
            value={form.verificationStatus}
            onChange={(e) =>
              update(
                "verificationStatus",
                e.target.value as ClubVerificationStatus,
              )
            }
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-slate-400">
            New clubs should normally remain Pending until their details have
            been checked.
          </p>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
        <Link
          href="/admin/clubs"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <ArrowLeft size={17} />
          Cancel
        </Link>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-900"
        >
          <Save size={17} />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
