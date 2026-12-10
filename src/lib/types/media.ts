export type MediaType = "Image" | "Video" | "Document";

export interface MediaItem {
  id: string;
  name: string;
  type: MediaType;
  url: string;
  folder: string;
  sizeKb?: number;
  uploadedBy?: string;
  uploadedAt: string; // YYYY-MM-DD
}
