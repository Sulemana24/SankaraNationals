"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MediaForm from "@/components/admin/media/MediaForm";
import {
  useMedia,
  useMediaStoreReady,
  updateMedia,
} from "@/lib/stores/media-store";
import type { MediaItem } from "@/lib/types/media";

interface EditMediaPageProps {
  params: Promise<{ id: string }>;
}

interface EditMediaClientProps {
  mediaId: string;
}

export default function EditMediaClient({ mediaId }: EditMediaClientProps) {
  const media = useMedia();
  const ready = useMediaStoreReady();

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f]/20 border-t-[#02167f]" />
      </div>
    );
  }

  const item = media.find((m) => m.id === mediaId);

  if (!item) {
    return (
      <div className="mx-auto max-w-5xl rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <h2 className="text-lg font-bold text-slate-900">Media not found</h2>
        <p className="mt-2 text-sm text-slate-500">
          The media item you are looking for no longer exists.
        </p>
        <Link
          href="/admin/media"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#02167f] hover:underline"
        >
          <ArrowLeft size={16} /> Back to Media Library
        </Link>
      </div>
    );
  }

  function handleSubmit(next: MediaItem) {
    updateMedia(item!.id, next);
    window.location.href = "/admin/media";
  }

  return (
    <MediaForm
      initialMedia={item}
      onSubmit={handleSubmit}
      submitLabel="Update Media"
    />
  );
}
