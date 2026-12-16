"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Image as ImageIcon,
  FolderOpen,
  User,
  Link2,
  Video,
  FileText,
} from "lucide-react";
import type { MediaItem, MediaType } from "@/lib/types/media";
import { getYouTubeId } from "@/lib/types/media";

interface MediaFormProps {
  initialMedia?: MediaItem;
  onSubmit: (item: MediaItem) => void;
  submitLabel?: string;
}

type MediaFormValues = Omit<MediaItem, "id" | "youtubeId">;

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const types: MediaType[] = ["Video", "Image", "Document"];

const emptyForm: MediaFormValues = {
  name: "",
  description: "",
  type: "Video",
  url: "",
  folder: "Videos",
  sizeKb: undefined,
  uploadedBy: "",
  uploadedAt: new Date().toISOString().slice(0, 10),
};

function getInitialValues(item?: MediaItem): MediaFormValues {
  if (!item) return emptyForm;
  return { ...emptyForm, ...item, type: item.type ?? "Video" };
}

function NumberField({
  label,
  value,
  onChange,
  placeholder = "0",
}: {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        type="number"
        min="0"
        step="1"
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(event) => {
          const raw = event.target.value;
          onChange(raw === "" ? undefined : Number(raw));
        }}
        className={inputClass}
      />
    </div>
  );
}

export default function MediaForm({
  initialMedia,
  onSubmit,
  submitLabel = "Save Media",
}: MediaFormProps) {
  const [form, setForm] = useState<MediaFormValues>(() =>
    getInitialValues(initialMedia),
  );
  const [error, setError] = useState("");

  const isVideo = form.type === "Video";

  function update<K extends keyof MediaFormValues>(
    field: K,
    value: MediaFormValues[K],
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Please enter a title.");
      return;
    }

    if (!form.url.trim()) {
      setError(
        isVideo
          ? "Please paste a YouTube link."
          : "Please provide a media URL.",
      );
      return;
    }

    try {
      new URL(form.url);
    } catch {
      setError("Please enter a valid URL (including http:// or https://).");
      return;
    }

    const youtubeId = isVideo ? getYouTubeId(form.url) : null;

    if (isVideo && !youtubeId) {
      setError(
        "Please enter a valid YouTube link (watch, youtu.be, embed or shorts).",
      );
      return;
    }

    if (!form.folder.trim()) {
      setError("Please specify a folder.");
      return;
    }

    if (
      form.sizeKb !== undefined &&
      (!Number.isInteger(form.sizeKb) || form.sizeKb < 0)
    ) {
      setError("File size must be a non-negative whole number.");
      return;
    }

    const item: MediaItem = {
      ...form,
      id: initialMedia?.id ?? crypto.randomUUID(),
      name: form.name.trim(),
      description: form.description?.trim() || undefined,
      url: form.url.trim(),
      folder: form.folder.trim(),
      youtubeId: youtubeId ?? undefined,
      uploadedBy: form.uploadedBy?.trim() || undefined,
      uploadedAt: form.uploadedAt || new Date().toISOString().slice(0, 10),
    };

    onSubmit(item);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-5xl space-y-6 pb-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/media"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#02167f]"
          >
            <ArrowLeft size={16} />
            Back to Media Library
          </Link>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {initialMedia ? "Edit Media" : "Add Media"}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Add a video (YouTube link), image or document to the library.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Asset */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-[#02167f]">
            {isVideo ? <Video size={20} /> : <ImageIcon size={20} />}
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Asset Details</h2>
            <p className="text-sm text-slate-500">
              Title, type, short description and source link.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Title *</label>
            <input
              required
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              className={inputClass}
              placeholder="e.g. Sankara Nationals 2–1 Real Tamale United | Highlights"
            />
          </div>

          <div>
            <label className={labelClass}>Media Type *</label>
            <select
              value={form.type}
              onChange={(event) =>
                update("type", event.target.value as MediaType)
              }
              className={inputClass}
            >
              {types.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Short Description</label>
            <textarea
              value={form.description ?? ""}
              onChange={(event) => update("description", event.target.value)}
              rows={3}
              maxLength={300}
              className={`${inputClass} resize-none`}
              placeholder="A short summary shown under the title."
            />
            <p className="mt-1 text-right text-xs text-slate-400">
              {(form.description ?? "").length}/300
            </p>
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>
              {isVideo ? "YouTube Link *" : "Source URL *"}
            </label>
            <div className="relative">
              {isVideo ? (
                <Video
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
              ) : (
                <Link2
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
              )}
              <input
                required
                value={form.url}
                onChange={(event) => update("url", event.target.value)}
                className={`${inputClass} pl-11`}
                placeholder={
                  isVideo
                    ? "https://www.youtube.com/watch?v=..."
                    : "https://..."
                }
              />
            </div>
            {isVideo && (
              <p className="mt-1.5 text-xs text-slate-400">
                Supports youtube.com/watch, youtu.be, /embed and /shorts links.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Organization */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <FolderOpen size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Organization</h2>
            <p className="text-sm text-slate-500">
              Folder, date and upload metadata.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Folder *</label>
            <input
              required
              value={form.folder}
              onChange={(event) => update("folder", event.target.value)}
              className={inputClass}
              placeholder="e.g. Highlights / 2026"
            />
          </div>

          <div>
            <label className={labelClass}>Date</label>
            <input
              type="date"
              value={form.uploadedAt}
              onChange={(event) => update("uploadedAt", event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Uploaded By</label>
            <div className="relative">
              <User
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={form.uploadedBy ?? ""}
                onChange={(event) => update("uploadedBy", event.target.value)}
                className={`${inputClass} pl-11`}
                placeholder="Admin name"
              />
            </div>
          </div>

          {!isVideo && (
            <NumberField
              label="File Size (KB)"
              value={form.sizeKb}
              onChange={(value) => update("sizeKb", value)}
            />
          )}
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <Link
          href="/admin/media"
          className="rounded-xl border border-slate-200 px-6 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Cancel
        </Link>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#03115f]"
        >
          <Save size={17} />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
