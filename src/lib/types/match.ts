export type MatchStatus =
  | "Upcoming"
  | "Live"
  | "Completed"
  | "Postponed"
  | "Cancelled";

export type MatchVenueType = "Home" | "Away" | "Neutral";

export type MatchEventType =
  | "Goal"
  | "Own Goal"
  | "Penalty"
  | "Yellow Card"
  | "Red Card"
  | "Substitution";

export type MatchPeriod =
  | "First Half"
  | "Half Time"
  | "Second Half"
  | "Extra Time"
  | "Full Time"
  | "Penalties";

export interface MatchEvent {
  id: string;
  type: MatchEventType;
  minute: number;
  addedTime?: number;
  team: "Home" | "Away";
  playerId?: string;
  playerName: string;
  relatedPlayerId?: string;
  relatedPlayerName?: string;
  description?: string;
}

export interface MatchLineupPlayer {
  playerId: string;
  playerName: string;
  squadNumber: number;
  position: string;
  isStarting: boolean;
  isCaptain?: boolean;
}

export interface Match {
  id: string;

  competition: string;
  season: string;
  competitionName?: string;
  seasonName?: string;
  round?: string;
  homeClubId?: string;
  awayClubId?: string;
  homeTeam: string;
  awayTeam: string;
  opponentLogo?: string;

  matchDate: string;
  kickoffTime: string;

  venue: string;
  venueType: MatchVenueType;
  city?: string;

  status: MatchStatus;

  homeScore?: number;
  awayScore?: number;
  homePenaltyScore?: number;
  awayPenaltyScore?: number;

  currentMinute?: number;
  currentPeriod?: MatchPeriod;

  attendance?: number;

  referee?: string;
  assistantReferees?: string[];

  events?: MatchEvent[];
  homeLineup?: MatchLineupPlayer[];
  awayLineup?: MatchLineupPlayer[];

  matchReport?: string;
  featuredImageUrl?: string;
  highlightsUrl?: string;

  createdAt: string;
  updatedAt: string;
}
