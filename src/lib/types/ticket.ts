export type TicketStatus = "Available" | "Low Stock" | "Sold Out" | "Closed";

export type TicketCategory =
  | "Match Day"
  | "Season Pass"
  | "VIP Hospitality"
  | "Away Travel"
  | "Community"
  | "Youth";

export interface Ticket {
  id: string;
  title: string;
  category: TicketCategory;
  status: TicketStatus;
  fixture?: string;
  venue?: string;
  matchDate: string;
  salesEnd?: string;
  price?: number;
  currency: "GHS" | "USD";
  quantity?: number;
  sold?: number;
  createdAt?: string;
  updatedAt?: string;
}
