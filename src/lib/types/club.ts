export type ClubCategory =
  | "Premier League"
  | "Division One"
  | "Division Two"
  | "Colts"
  | "Academy"
  | "Other";

export type ClubVerificationStatus = "Verified" | "Pending" | "Unverified";

export interface Club {
  id: string;
  name: string;
  shortName: string;
  crestUrl?: string;

  location: string;
  region: string;
  category: ClubCategory;

  verificationStatus: ClubVerificationStatus;
  contactPerson?: string;
  phone?: string;
  email?: string;
  website?: string;

  createdAt?: string;
  updatedAt?: string;
}

export interface Club {
  id: string;
  name: string;
  shortName: string;
  crestUrl?: string;

  isOurClub?: boolean;

  location: string;
  region: string;
  category: ClubCategory;

  verificationStatus: ClubVerificationStatus;
  contactPerson?: string;
  phone?: string;
  email?: string;
  website?: string;

  createdAt?: string;
  updatedAt?: string;
}
