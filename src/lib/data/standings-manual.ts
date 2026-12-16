export interface ManualTeamStanding {
  name: string;
  shortName: string;
  primaryColor: string;
  played: number;
  /** Goal difference from poster (GD). */
  goalDifference?: number;
  /** Optional goals for/against if you want GF fallback tiebreak. */
  gf?: number;
  ga?: number;
  points: number;
  won?: number;
  drawn?: number;
  lost?: number;
  form?: string;
}

/**
 * UMB Division One League — Zone 1A (2025/26)
 *
 * After each matchday, edit only:
 *   - played
 *   - goalDifference (or gf/ga)
 *   - points
 *   - optionally won/drawn/lost/form
 *
 * Standings order is recalculated automatically:
 *   points DESC -> GD DESC -> GF DESC
 */
export const ZONE_1A_STANDINGS: ManualTeamStanding[] = [
  {
    name: "Sankara Nationals",
    shortName: "SNK",
    primaryColor: "#02167f",
    played: 11,
    goalDifference: 9,
    points: 25,
  },
  {
    name: "Real Tamale United",
    shortName: "RTU",
    primaryColor: "#d4af37",
    played: 11,
    goalDifference: 8,
    points: 21,
  },
  {
    name: "Steadfast FC",
    shortName: "SFC",
    primaryColor: "#0f766e",
    played: 11,
    goalDifference: 6,
    points: 18,
  },
  {
    name: "Northern City FC",
    shortName: "NCFC",
    primaryColor: "#1d4ed8",
    played: 11,
    goalDifference: 2,
    points: 15,
  },
  {
    name: "Berekum City FC",
    shortName: "BCFC",
    primaryColor: "#7c3aed",
    played: 11,
    goalDifference: -4,
    points: 13,
  },
  {
    name: "Wa Power SC",
    shortName: "WPS",
    primaryColor: "#b91c1c",
    played: 11,
    goalDifference: -3,
    points: 10,
  },
  {
    name: "Tamale City FC",
    shortName: "TCFC",
    primaryColor: "#b45309",
    played: 11,
    goalDifference: -3,
    points: 9,
  },
  {
    name: "Kalibi SC",
    shortName: "KSC",
    primaryColor: "#374151",
    played: 11,
    goalDifference: -15,
    points: 9,
  },
];

export function getManualStandings() {
  return [...ZONE_1A_STANDINGS]
    .map((team) => {
      const gf = team.gf ?? 0;
      const ga = team.ga ?? 0;
      const gd = team.goalDifference ?? gf - ga;

      return {
        ...team,
        gf,
        ga,
        gd,
      };
    })
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gd !== a.gd) return b.gd - a.gd;
      return b.gf - a.gf;
    })
    .map((team, index) => ({
      position: index + 1,
      team: {
        name: team.name,
        shortName: team.shortName,
        primaryColor: team.primaryColor,
      },
      played: team.played,
      won: team.won ?? 0,
      drawn: team.drawn ?? 0,
      lost: team.lost ?? 0,
      gf: team.gf,
      ga: team.ga,
      gd: team.gd,
      points: team.points,
      form: team.form ?? "",
    }));
}
