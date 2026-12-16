export type MediaType = "Image" | "Video" | "Document";

export interface MediaItem {
  id: string;
  name: string;
  description?: string;
  type: MediaType;
  folder: string;
  url: string;
  sizeKb?: number;
  uploadedBy?: string;
  uploadedAt: string;
  youtubeId?: string;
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
