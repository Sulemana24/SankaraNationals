import type { Competition } from "@/lib/types/competition";

const demoDate = "2026-12-01T09:00:00.000Z";

export const initialCompetitions: Competition[] = [
  {
    id: "COMP-001",
    name: "Northern Regional Division",
    shortName: "NRD",
    type: "League",
    format: "League",
    organizer: "Northern Regional Football Association",
    region: "Northern Region",
    country: "Ghana",
    isActive: true,
    description:
      "Regional league competition for participating football clubs.",
    status: "Ongoing",
    currentSeasonId: "SEASON-001",
    seasons: [
      {
        id: "SEASON-001",
        name: "2026/2027",
        startDate: "2026-10-01",
        endDate: "2027-06-30",
        status: "Active",
        participatingClubIds: [
          "CLB-001",
          "CLB-002",
          "CLB-003",
          "CLB-004",
          "CLB-005",
          "CLB-006",
        ],
      },
    ],
    createdAt: demoDate,
    updatedAt: demoDate,
  },
  {
    id: "COMP-002",
    name: "Northern Regional Cup",
    shortName: "NRC",
    type: "Cup",
    format: "Knockout",
    organizer: "Northern Regional Football Association",
    region: "Northern Region",
    country: "Ghana",
    isActive: true,
    description:
      "Regional knockout cup competition for registered participating clubs.",
    status: "Upcoming",
    currentSeasonId: "SEASON-002",
    seasons: [
      {
        id: "SEASON-002",
        name: "2026/2027",
        startDate: "2027-01-10",
        endDate: "2027-04-30",
        status: "Upcoming",
        participatingClubIds: [
          "CLB-001",
          "CLB-002",
          "CLB-003",
          "CLB-004",
          "CLB-005",
          "CLB-006",
        ],
      },
    ],
    createdAt: demoDate,
    updatedAt: demoDate,
  },
];
