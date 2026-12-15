export type CompetitionType =
  | "League"
  | "Cup"
  | "International"
  | "Friendly"
  | "Tournament";

export type CompetitionStatus =
  | "Upcoming"
  | "Ongoing"
  | "Completed"
  | "Archived";

export type CompetitionFormat =
  | "League"
  | "Knockout"
  | "Group Stage & Knockout"
  | "Round Robin";

export type SeasonStatus = "Upcoming" | "Active" | "Completed";

export interface CompetitionSeason {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: SeasonStatus;
  participatingClubIds: string[];
  isCurrent?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Competition {
  id: string;
  name: string;
  shortName: string;
  type: CompetitionType;
  format: CompetitionFormat;
  organizer: string;
  region: string;
  country: string;
  description?: string;
  logoUrl?: string;
  isActive: boolean;
  status: CompetitionStatus;
  seasons: CompetitionSeason[];
  currentSeasonId?: string;
  createdAt: string;
  updatedAt: string;
}
