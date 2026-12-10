export type NewsStatus = "Published" | "Draft" | "Scheduled" | "Archived";

export type NewsCategory =
  | "Club News"
  | "Match Report"
  | "Transfer"
  | "Community"
  | "Academy"
  | "Interview";

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  category: NewsCategory;
  status: NewsStatus;
  publishedAt: string; // YYYY-MM-DD
  coverUrl?: string;
  views?: number;
  featured?: boolean;
}
