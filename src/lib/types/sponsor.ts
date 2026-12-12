export type SponsorCategory =
  | "Title Sponsor"
  | "Main Sponsor"
  | "Official Partner"
  | "Technical Partner"
  | "Media Partner"
  | "Community Partner";

export type SponsorStatus = "Active" | "Pending" | "Expired" | "Inactive";

export interface Sponsor {
  id: string;
  name: string;
  slug: string;
  category: SponsorCategory;
  tier: "platinum" | "gold" | "silver" | "bronze";
  status: SponsorStatus;

  logoUrl?: string;
  websiteUrl?: string;

  contactPerson?: string;
  email?: string;
  phone?: string;

  sponsorshipAmount?: number;
  currency: "GHS" | "USD";

  contractStart: string;
  contractEnd?: string;

  description?: string;
  benefits?: string[];
  isActive: boolean;
  displayOrder: number;

  createdAt: string;
  updatedAt: string;
}
