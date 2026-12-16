import { createClient } from "@/lib/supabase/server";

export interface PublicMediaItem {
  id: string;
  title: string;
  description: string;
  type: "video" | "photos";
  url: string;
  coverImage: string | null;
  galleryTitle: string;
  gallerySlug: string;
  date: string;
  youtubeId: string | null;
}

export function getYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1) || null;
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname.startsWith("/watch")) return u.searchParams.get("v");
      if (u.pathname.startsWith("/embed/"))
        return u.pathname.split("/")[2] || null;
      if (u.pathname.startsWith("/shorts/"))
        return u.pathname.split("/")[2] || null;
    }
    return null;
  } catch {
    return null;
  }
}

export async function getPublicMedia(): Promise<PublicMediaItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("media_items")
    .select(
      `
      id,
      title,
      description,
      type,
      url,
      thumbnail_url,
      created_at,
      gallery:media_galleries(
        title,
        slug,
        is_public
      )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching public media:", error);
    return [];
  }

  return (data ?? [])
    .filter((m: any) => m.gallery?.is_public !== false)
    .map((m: any) => {
      const rawType = String(m.type).toLowerCase();
      const isVideo = rawType === "video";

      return {
        id: m.id,
        title: m.title ?? "Untitled",
        description: m.description ?? "",
        type: isVideo ? "video" : "photos",
        url: m.url,
        coverImage: m.thumbnail_url ?? (isVideo ? youtubeThumb(m.url) : null),
        galleryTitle: m.gallery?.title ?? "Uncategorized",
        gallerySlug: m.gallery?.slug ?? "",
        date: (m.created_at ?? "").slice(0, 10),
        youtubeId: isVideo ? getYouTubeId(m.url) : null,
      };
    });
}

function youtubeThumb(url: string): string | null {
  const id = getYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}
