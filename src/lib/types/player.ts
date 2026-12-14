export type PlayerStatus =
  | "Active"
  | "Injured"
  | "Suspended"
  | "Transferred"
  | "Loaned";

export type PlayerPosition =
  | "Goalkeeper"
  | "Defender"
  | "Midfielder"
  | "Forward";

export type PlayerAvailability =
  | "Available"
  | "Injured"
  | "Suspended"
  | "Unavailable";

export type RegistrationStatus = "Registered" | "Pending" | "Unregistered";

export type ContractStatus = "Active" | "Expiring" | "Expired" | "No Contract";

export interface PlayerSeasonStats {
  id: string;
  season: string;
  appearances: number;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  minutesPlayed: number;
}

export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  squadNumber: number;
  position: PlayerPosition;
  nationality: string;
  dateOfBirth: string;
  preferredFoot: "Right" | "Left" | "Both";

  appearances: number;
  goals: number;
  assists: number;
  yellowCards?: number;
  redCards?: number;
  minutesPlayed?: number;

  status: PlayerStatus;
  availability?: PlayerAvailability;
  availabilityNotes?: string;
  medicalNotes?: string;
  expectedReturnDate?: string;

  joinedDate: string;
  photoUrl?: string;
  height?: number | "";
  weight?: number | "";
  bio?: string;

  contractStart?: string;
  contractEnd?: string;
  contractStatus?: ContractStatus;
  registrationStatus?: RegistrationStatus;

  previousClubs?: string[];
  seasonStats?: PlayerSeasonStats[];
}
