"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Plus, X } from "lucide-react";

import type {
  Sponsor,
  SponsorCategory,
  SponsorStatus,
} from "@/lib/types/sponsor";

import { addSponsor, updateSponsor } from "@/lib/stores/sponsor-store";

interface SponsorFormProps {
  mode: "create" | "edit";
  sponsor?: Sponsor;
}

const categories: SponsorCategory[] = [
  "Title Sponsor",
  "Main Sponsor",
  "Official Partner",
  "Technical Partner",
  "Media Partner",
  "Community Partner",
];

const statuses: SponsorStatus[] = ["Active", "Pending", "Expired", "Inactive"];

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

export default function SponsorForm({ mode, sponsor }: SponsorFormProps) {
  const router = useRouter();

  const [name, setName] = useState(sponsor?.name ?? "");
  const [category, setCategory] = useState<SponsorCategory>(
    sponsor?.category ?? "Official Partner",
  );
  const [status, setStatus] = useState<SponsorStatus>(
    sponsor?.status ?? "Pending",
  );
  const [logoUrl, setLogoUrl] = useState(sponsor?.logoUrl ?? "");
  const [website, setWebsite] = useState(sponsor?.websiteUrl ?? "");
  const [contactPerson, setContactPerson] = useState(
    sponsor?.contactPerson ?? "",
  );
  const [email, setEmail] = useState(sponsor?.email ?? "");
  const [phone, setPhone] = useState(sponsor?.phone ?? "");
  const [amount, setAmount] = useState(
    sponsor?.sponsorshipAmount?.toString() ?? "",
  );
  const [currency, setCurrency] = useState<"GHS" | "USD">(
    sponsor?.currency ?? "GHS",
  );
  const [startDate, setStartDate] = useState(sponsor?.contractStart ?? "");
  const [endDate, setEndDate] = useState(sponsor?.contractEnd ?? "");
  const [description, setDescription] = useState(sponsor?.description ?? "");
  const [benefits, setBenefits] = useState<string[]>(sponsor?.benefits ?? []);
  const [benefitInput, setBenefitInput] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function addBenefit() {
    const value = benefitInput.trim();

    if (!value) return;

    if (
      benefits.some((benefit) => benefit.toLowerCase() === value.toLowerCase())
    ) {
      setBenefitInput("");
      return;
    }

    setBenefits((current) => [...current, value]);
    setBenefitInput("");
  }

  function removeBenefit(index: number) {
    setBenefits((current) => current.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter the sponsor name.");
      return;
    }

    if (!startDate || !endDate) {
      setError("Please provide the agreement start and end dates.");
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      setError("The agreement end date cannot be before the start date.");
      return;
    }

    const parsedAmount = amount.trim() ? Number(amount) : undefined;

    if (
      parsedAmount !== undefined &&
      (!Number.isFinite(parsedAmount) || parsedAmount < 0)
    ) {
      setError("Please enter a valid sponsorship amount.");
      return;
    }

    setSaving(true);

    const now = new Date().toISOString();
    const sponsorData = {
      id: `SPN-${Date.now()}`,
      name: name.trim(),
      slug: name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-"),
      category,
      tier: "bronze" as const,
      status,
      logoUrl: logoUrl.trim(),
      websiteUrl: website.trim(),
      contactPerson: contactPerson.trim(),
      email: email.trim(),
      phone: phone.trim(),
      sponsorshipAmount: parsedAmount,
      currency,
      contractStart: startDate,
      contractEnd: endDate,
      description: description.trim(),
      benefits,
      isActive: status === "Active",
      displayOrder: 0,
      createdAt: now,
      updatedAt: now,
    };

    const result =
      mode === "create"
        ? await addSponsor(sponsorData)
        : sponsor
          ? await updateSponsor({ ...sponsorData, id: sponsor.id })
          : { success: false, message: "Sponsor information is missing." };

    if (!result.success) {
      setError(result.message);
      setSaving(false);
      return;
    }

    router.push("/admin/sponsors");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => router.push("/admin/sponsors")}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#02167f]"
          >
            <ArrowLeft size={16} />
            Back to sponsors
          </button>

          <h1 className="text-2xl font-bold text-gray-900">
            {mode === "create" ? "Add Sponsor" : "Edit Sponsor"}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {mode === "create"
              ? "Add a new sponsor or partnership to the club."
              : "Update the sponsor's information and agreement details."}
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#02167f]/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={17} />
          {saving
            ? "Saving..."
            : mode === "create"
              ? "Add Sponsor"
              : "Save Changes"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Sponsor Information */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            Sponsor Information
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Basic details about the sponsoring organisation.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Sponsor Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter sponsor name"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Sponsor Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as SponsorCategory)}
              className={inputClass}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Sponsor Status *</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as SponsorStatus)}
              className={inputClass}
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Logo URL</label>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://example.com/logo.png"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Website</label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://example.com"
              className={inputClass}
            />
          </div>
        </div>

        {logoUrl && (
          <div className="mt-5">
            <p className={labelClass}>Logo Preview</p>
            <div className="flex h-24 w-40 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 p-3">
              <img
                src={logoUrl}
                alt="Sponsor logo preview"
                className="max-h-full max-w-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Contact Information */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            Contact Information
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            How the club can reach the sponsor.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Contact Person</label>
            <input
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              placeholder="Contact person's name"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+233 ..."
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Agreement Details */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            Sponsorship Agreement
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Record the sponsorship value and agreement period.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Sponsorship Amount</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as "GHS" | "USD")}
              className={inputClass}
            >
              <option value="GHS">GHS - Ghana Cedi</option>
              <option value="USD">USD - US Dollar</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Agreement Start Date *</label>
            <input
              required
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Agreement End Date *</label>
            <input
              required
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate || undefined}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            Sponsorship Benefits
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            List the benefits or commitments included in the agreement.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={benefitInput}
            onChange={(e) => setBenefitInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addBenefit();
              }
            }}
            placeholder="e.g. Logo on matchday jerseys"
            className={inputClass}
          />

          <button
            type="button"
            onClick={addBenefit}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#ffd014] px-5 py-3 text-sm font-bold text-[#02167f] transition hover:bg-[#f0c000]"
          >
            <Plus size={17} />
            Add Benefit
          </button>
        </div>

        {benefits.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {benefits.map((benefit, index) => (
              <span
                key={`${benefit}-${index}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#02167f]/5 px-3 py-2 text-sm font-medium text-[#02167f]"
              >
                {benefit}
                <button
                  type="button"
                  onClick={() => removeBenefit(index)}
                  aria-label={`Remove ${benefit}`}
                  className="rounded-full p-0.5 transition hover:bg-[#02167f]/10"
                >
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Description */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
        <h2 className="mb-2 text-lg font-bold text-gray-900">
          Additional Information
        </h2>
        <p className="mb-5 text-sm text-gray-500">
          Add a short description of the sponsorship arrangement.
        </p>

        <textarea
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter sponsorship details..."
          className={`${inputClass} resize-y`}
        />
      </section>

      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => router.push("/admin/sponsors")}
          className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#02167f]/90 disabled:opacity-60"
        >
          <Save size={17} />
          {saving
            ? "Saving..."
            : mode === "create"
              ? "Add Sponsor"
              : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
