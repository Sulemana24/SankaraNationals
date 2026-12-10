"use client";

import { useRouter } from "next/navigation";
import MediaForm from "@/components/admin/media/MediaForm";
import { addMedia } from "@/lib/stores/media-store";
import type { MediaItem } from "@/lib/types/media";

export default function NewMediaPage() {
  const router = useRouter();

  function handleSubmit(item: MediaItem) {
    const result = addMedia(item);
    if (result.success) router.push("/admin/media");
  }

  return <MediaForm onSubmit={handleSubmit} submitLabel="Upload Media" />;
}
