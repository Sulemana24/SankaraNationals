"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Image as ImageIcon,
  Video,
  FileText,
  Trash2,
  Download,
  FolderOpen,
  HardDrive,
  X,
  Play,
} from "lucide-react";

import {
  useMedia,
  useMediaStoreReady,
  deleteMedia,
} from "@/lib/stores/media-store";

import type { MediaItem, MediaType } from "@/lib/types/media";
import { getYouTubeId } from "@/lib/types/media";

const types: MediaType[] = ["Image", "Video", "Document"];

const typeStyles: Record<MediaType, string> = {
  Image: "bg-[#02167f]/5 text-[#02167f]",
  Video: "bg-amber-50 text-amber-700",
  Document: "bg-gray-100 text-gray-600",
};

const typeIcons: Record<MediaType, typeof ImageIcon> = {
  Image: ImageIcon,
  Video: Video,
  Document: FileText,
};

function formatDate(date: string) {
  if (!date) return "Not specified";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatSize(sizeKb?: number) {
  if (sizeKb === undefined) return "—";
  if (sizeKb < 1024) return `${sizeKb} KB`;
  return `${(sizeKb / 1024).toFixed(1)} MB`;
}

function exportMedia(items: MediaItem[]) {
  const headers = [
    "Media ID",
    "Name",
    "Description",
    "Type",
    "Folder",
    "URL",
    "Size (KB)",
    "Uploaded By",
    "Uploaded At",
  ];

  const rows = items.map((item) => [
    item.id,
    item.name,
    item.description ?? "",
    item.type,
    item.folder,
    item.url,
    item.sizeKb ?? "",
    item.uploadedBy ?? "",
    item.uploadedAt,
  ]);

  const escapeCsv = (value: string | number) =>
    `"${String(value).replace(/"/g, '""')}"`;

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "sankara-media.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function MediaPage() {
  const media = useMedia();
  const ready = useMediaStoreReady();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [folderFilter, setFolderFilter] = useState("All");
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const [error, setError] = useState("");

  const folders = useMemo(() => {
    const set = new Set(media.map((m) => m.folder).filter(Boolean));
    return Array.from(set);
  }, [media]);

  const stats = useMemo(() => {
    const images = media.filter((m) => m.type === "Image").length;
    const videos = media.filter((m) => m.type === "Video").length;
    const docs = media.filter((m) => m.type === "Document").length;
    const totalSize = media.reduce((sum, m) => sum + (m.sizeKb ?? 0), 0);
    return { total: media.length, images, videos, docs, totalSize };
  }, [media]);

  const filteredMedia = useMemo(() => {
    const query = search.trim().toLowerCase();
    return media.filter((item) => {
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query) ||
        item.folder.toLowerCase().includes(query) ||
        item.uploadedBy?.toLowerCase().includes(query);

      const matchesType = typeFilter === "All" || item.type === typeFilter;
      const matchesFolder =
        folderFilter === "All" || item.folder === folderFilter;

      return matchesSearch && matchesType && matchesFolder;
    });
  }, [media, search, typeFilter, folderFilter]);

  function handleDelete() {
    if (!deleteTarget) return;
    const result = deleteMedia(deleteTarget.id);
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
          <h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
          <p className="mt-1 text-sm text-gray-500">
            Upload, organize and manage images, videos and documents.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => exportMedia(filteredMedia)}
            disabled={filteredMedia.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} />
            Export CSV
          </button>

          <Link
            href="/admin/media/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#02167f]/90"
          >
            <Plus size={18} />
            Upload Media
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
            <p className="text-sm font-medium text-gray-500">Total Assets</p>
            <div className="rounded-xl bg-[#02167f]/5 p-3 text-[#02167f]">
              <HardDrive size={20} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">{stats.total}</p>
          <p className="mt-1 text-xs text-gray-500">All uploaded media</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Images</p>
            <div className="rounded-xl bg-[#02167f]/5 p-3 text-[#02167f]">
              <ImageIcon size={20} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {stats.images}
          </p>
          <p className="mt-1 text-xs text-gray-500">Photos and graphics</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Videos</p>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Video size={20} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {stats.videos}
          </p>
          <p className="mt-1 text-xs text-gray-500">Clips and highlights</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Documents</p>
            <div className="rounded-xl bg-gray-100 p-3 text-gray-600">
              <FileText size={20} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">{stats.docs}</p>
          <p className="mt-1 text-xs text-gray-500">PDFs and files</p>
        </div>
      </section>

      {/* Storage Summary */}
      <section className="rounded-2xl bg-[#02167f] p-6 text-white sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-white/70">
              Total Storage Used
            </p>
            <p className="mt-2 text-3xl font-bold">
              {formatSize(stats.totalSize)}
            </p>
            <p className="mt-2 text-xs text-white/60">
              Demo summary based on recorded file sizes.
            </p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <FolderOpen size={27} />
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_180px_200px]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search media, descriptions, folders or uploaders..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#02167f]"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#02167f]"
          >
            <option value="All">All Types</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={folderFilter}
            onChange={(e) => setFolderFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#02167f]"
          >
            <option value="All">All Folders</option>
            {folders.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
          <p>
            Showing{" "}
            <strong className="text-gray-900">{filteredMedia.length}</strong> of{" "}
            <strong className="text-gray-900">{media.length}</strong> assets
          </p>

          {(search || typeFilter !== "All" || folderFilter !== "All") && (
            <button
              onClick={() => {
                setSearch("");
                setTypeFilter("All");
                setFolderFilter("All");
              }}
              className="font-semibold text-[#02167f] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Media Grid */}
      {filteredMedia.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <ImageIcon size={42} className="mx-auto text-gray-300" />
          <h3 className="mt-4 text-lg font-bold text-gray-900">
            No media found
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Try adjusting your search or upload a new asset.
          </p>
          <Link
            href="/admin/media/new"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white"
          >
            <Plus size={17} />
            Upload Media
          </Link>
        </div>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredMedia.map((item) => {
            const Icon = typeIcons[item.type];
            const ytId =
              item.type === "Video"
                ? (item.youtubeId ?? getYouTubeId(item.url))
                : null;

            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:border-[#02167f]/30 hover:shadow-md"
              >
                <div className="p-5">
                  <div className="relative mb-5 flex h-40 w-full items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                    {item.type === "Image" && item.url ? (
                      <img
                        src={item.url}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : ytId ? (
                      <>
                        <img
                          src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#02167f] shadow-md">
                            <Play
                              size={18}
                              className="ml-0.5"
                              fill="currentColor"
                            />
                          </span>
                        </span>
                      </>
                    ) : (
                      <Icon size={34} className="text-[#02167f]" />
                    )}

                    <span
                      className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${typeStyles[item.type]}`}
                    >
                      {item.type}
                    </span>
                  </div>

                  <h3 className="truncate text-lg font-bold text-gray-900">
                    {item.name}
                  </h3>

                  {item.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                      {item.description}
                    </p>
                  )}

                  <p className="mt-2 text-xs font-medium uppercase tracking-wider text-gray-400">
                    {item.folder}
                  </p>

                  <div className="mt-5 space-y-3 border-t border-gray-100 pt-5 text-sm">
                    {item.type !== "Video" && (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-gray-500">Size</span>
                        <span className="font-medium text-gray-800">
                          {formatSize(item.sizeKb)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-gray-500">Date</span>
                      <span className="font-medium text-gray-800">
                        {formatDate(item.uploadedAt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-gray-500">By</span>
                      <span className="truncate font-medium text-gray-800">
                        {item.uploadedBy || "Unknown"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/70 px-5 py-3">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-[#02167f]"
                  >
                    {item.type === "Video" ? (
                      <>
                        <Play size={16} />
                        Watch
                      </>
                    ) : (
                      <>
                        <Download size={16} />
                        Open
                      </>
                    )}
                  </a>

                  <button
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.name}`}
                    className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>
            <h3 className="mt-5 text-lg font-bold text-gray-900">
              Delete Media?
            </h3>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <strong className="text-gray-900">{deleteTarget.name}</strong>?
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
                Delete Media
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
