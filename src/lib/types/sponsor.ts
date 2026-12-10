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
  category: SponsorCategory;
  status: SponsorStatus;

  logoUrl?: string;
  website?: string;

  contactPerson?: string;
  email?: string;
  phone?: string;

  sponsorshipAmount?: number;
  currency: "GHS" | "USD";

  startDate: string;
  endDate: string;

  description?: string;
  benefits?: string[];

  createdAt: string;
  updatedAt: string;
}
