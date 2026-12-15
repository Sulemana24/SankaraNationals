import { createClient } from "@/lib/supabase/server";
import { getUpcomingMatches, getRecentResults } from "./matches-server";

export interface DashboardStats {
  totalPlayers: number;
  firstTeam: number;
  upcomingMatches: number;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goalsScored: number;
  newsArticles: number;
  pendingMemberships: number;
  activeSponsors: number;
  academyPlayers: number;
}

export interface DashboardMatch {
  id: string;
  homeTeam: string;
  awayTeam: string;
  score?: string;
  time?: string;
  competition: string;
  date: string;
  status: string;
}

export interface TopScorer {
  rank: number;
  name: string;
  goals: number;
  assists: number;
  position: string;
}

export interface Activity {
  id: string;
  action: string;
  entity: string;
  description: string;
  time: string;
  user: string;
}

export interface DashboardMetrics {
  totalPlayers: number;
  firstTeam: number;
  upcomingMatches: number;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goalsScored: number;
  newsArticles: number;
  pendingMemberships: number;
  activeSponsors: number;
  academyPlayers: number;
}

export type DashboardMetricKey = keyof DashboardMetrics;

export interface DashboardStatChange {
  change: string;
  changeType: "increase" | "decrease" | "neutral";
}

export interface DashboardStats extends DashboardMetrics {
  changes: Record<DashboardMetricKey, DashboardStatChange>;
  comparisonLabel: string;
}

function getMonthStart(date: Date): string {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))
    .toISOString()
    .slice(0, 10);
}

function getPreviousMonthStart(date: Date): string {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - 1, 1))
    .toISOString()
    .slice(0, 10);
}

function calculateChange(
  current: number,
  previous: number | null,
): DashboardStatChange {
  if (previous === null) {
    return {
      change: "—",
      changeType: "neutral",
    };
  }

  const difference = current - previous;

  return {
    change:
      difference > 0
        ? `+${difference}`
        : difference < 0
          ? `${difference}`
          : "0",
    changeType:
      difference > 0 ? "increase" : difference < 0 ? "decrease" : "neutral",
  };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();

  const [
    { count: totalPlayers },
    { count: firstTeam },
    { count: upcomingMatches },
    { count: matchesPlayed },
    { count: wins },
    { count: draws },
    { count: losses },
    { count: newsArticles },
    { count: pendingMemberships },
    { count: activeSponsors },
    { count: academyPlayers },
  ] = await Promise.all([
    supabase
      .from("players")
      .select("*", { count: "exact", head: true })
      .eq("status", "active"),

    supabase
      .from("players")
      .select("*", { count: "exact", head: true })
      .eq("status", "active")
      .eq("is_first_team", true),

    supabase
      .from("matches")
      .select("*", { count: "exact", head: true })
      .eq("status", "scheduled"),

    supabase
      .from("matches")
      .select("*", { count: "exact", head: true })
      .eq("status", "completed"),

    supabase
      .from("matches")
      .select("*", { count: "exact", head: true })
      .eq("result", "win"),

    supabase
      .from("matches")
      .select("*", { count: "exact", head: true })
      .eq("result", "draw"),

    supabase
      .from("matches")
      .select("*", { count: "exact", head: true })
      .eq("result", "loss"),

    supabase
      .from("news")
      .select("*", { count: "exact", head: true })
      .eq("status", "published"),

    supabase
      .from("memberships")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),

    supabase
      .from("sponsors")
      .select("*", { count: "exact", head: true })
      .eq("status", "Active"),

    supabase
      .from("players")
      .select("*", { count: "exact", head: true })
      .eq("status", "active")
      .eq("is_academy", true),
  ]);

  const { data: goalRows, error: goalsError } = await supabase
    .from("matches")
    .select("home_score, away_score");

  if (goalsError) {
    console.error("Failed to fetch dashboard goals:", goalsError);
  }

  const goalsScoredTotal = (goalRows ?? []).reduce(
    (sum, match) => sum + (match.home_score ?? 0) + (match.away_score ?? 0),
    0,
  );

  const currentStats: DashboardMetrics = {
    totalPlayers: totalPlayers ?? 0,
    firstTeam: firstTeam ?? 0,
    upcomingMatches: upcomingMatches ?? 0,
    matchesPlayed: matchesPlayed ?? 0,
    wins: wins ?? 0,
    draws: draws ?? 0,
    losses: losses ?? 0,
    goalsScored: goalsScoredTotal,
    newsArticles: newsArticles ?? 0,
    pendingMemberships: pendingMemberships ?? 0,
    activeSponsors: activeSponsors ?? 0,
    academyPlayers: academyPlayers ?? 0,
  };

  // Use UTC dates consistently with the snapshot table.
  const today = new Date().toISOString().slice(0, 10);
  const now = new Date();
  const currentMonthStart = getMonthStart(now);
  const previousMonthStart = getPreviousMonthStart(now);

  // Map TypeScript metric names to Supabase column names.
  const snapshot = {
    snapshot_date: today,
    total_players: currentStats.totalPlayers,
    first_team: currentStats.firstTeam,
    upcoming_matches: currentStats.upcomingMatches,
    matches_played: currentStats.matchesPlayed,
    wins: currentStats.wins,
    draws: currentStats.draws,
    losses: currentStats.losses,
    goals_scored: currentStats.goalsScored,
    news_articles: currentStats.newsArticles,
    pending_memberships: currentStats.pendingMemberships,
    active_sponsors: currentStats.activeSponsors,
    academy_players: currentStats.academyPlayers,
  };

  // Save or refresh today's snapshot.
  const { error: snapshotError } = await supabase
    .from("dashboard_stats_history")
    .upsert(snapshot, {
      onConflict: "snapshot_date",
    });

  if (snapshotError) {
    console.error("Failed to save dashboard statistics snapshot:", {
      message: snapshotError.message,
      code: snapshotError.code,
      details: snapshotError.details,
      hint: snapshotError.hint,
    });
  }

  // Get the latest available snapshot from the previous calendar month.
  const { data: previousSnapshot, error: historyError } = await supabase
    .from("dashboard_stats_history")
    .select("*")
    .gte("snapshot_date", previousMonthStart)
    .lt("snapshot_date", currentMonthStart)
    .order("snapshot_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (historyError) {
    console.error(
      "Failed to fetch dashboard statistics history:",
      historyError,
    );
  }

  const metricKeys: DashboardMetricKey[] = [
    "totalPlayers",
    "firstTeam",
    "upcomingMatches",
    "matchesPlayed",
    "wins",
    "draws",
    "losses",
    "goalsScored",
    "newsArticles",
    "pendingMemberships",
    "activeSponsors",
    "academyPlayers",
  ];

  const changes = Object.fromEntries(
    metricKeys.map((key) => [
      key,
      calculateChange(
        currentStats[key],
        previousSnapshot ? Number(previousSnapshot[key] ?? 0) : null,
      ),
    ]),
  ) as Record<DashboardMetricKey, DashboardStatChange>;

  return {
    ...currentStats,
    changes,
    comparisonLabel: previousSnapshot ? "vs last month" : "Building history",
  };
}

export async function getDashboardMatches(): Promise<{
  recentMatches: DashboardMatch[];
  upcomingMatches: DashboardMatch[];
}> {
  const [recentResults, upcoming] = await Promise.all([
    getRecentResults(5),
    getUpcomingMatches(3),
  ]);

  return {
    recentMatches: recentResults.map((m) => ({
      id: m.id,
      homeTeam: m.home_team.name,
      awayTeam: m.away_team.name,
      score:
        m.home_score !== null && m.away_score !== null
          ? `${m.home_score} - ${m.away_score}`
          : undefined,
      competition: m.competition.name,
      date: m.match_date,
      status: m.status,
    })),
    upcomingMatches: upcoming.map((m) => ({
      id: m.id,
      homeTeam: m.home_team.name,
      awayTeam: m.away_team.name,
      time: m.kickoff_time,
      competition: m.competition.name,
      date: m.match_date,
      status: m.status,
    })),
  };
}

export async function getTopScorers(): Promise<TopScorer[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("players")
    .select("first_name, last_name, goals, assists, position")
    .eq("status", "active")
    .order("goals", { ascending: false })
    .limit(5);

  if (!data) return [];

  return data.map((p, i) => ({
    rank: i + 1,
    name: `${p.first_name} ${p.last_name}`,
    goals: p.goals || 0,
    assists: p.assists || 0,
    position: p.position,
  }));
}

interface RawActivity {
  id: string;
  action: string;
  entity: string;
  createdAt: string;
  user: string;
  details: Record<string, unknown> | null;
}

async function getRawActivity(): Promise<RawActivity[]> {
  const supabase = await createClient();

  const { data: logs, error: logsError } = await supabase
    .from("activity_logs")
    .select(
      "id, user_id, action, entity_type, created_at, old_values, new_values",
    )
    .order("created_at", { ascending: false })
    .limit(10);

  if (logsError) {
    console.error("Failed to fetch activity logs:", logsError);
    return [];
  }

  if (!logs?.length) return [];

  const userIds = [
    ...new Set(
      logs.map((log) => log.user_id).filter((id): id is string => Boolean(id)),
    ),
  ];

  const profileMap = new Map<string, string>();

  if (userIds.length > 0) {
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("id, email")
      .in("id", userIds);

    if (error) {
      console.error("Failed to fetch activity profiles:", error);
    } else {
      profiles?.forEach((profile) => {
        profileMap.set(profile.id, profile.email || "Admin");
      });
    }
  }

  return logs.map((log) => ({
    id: log.id,
    action: log.action,
    entity: log.entity_type,
    createdAt: log.created_at,
    user: log.user_id ? profileMap.get(log.user_id) || "Admin" : "System",
    details: (log.action === "deleted"
      ? log.old_values
      : log.new_values) as Record<string, unknown> | null,
  }));
}

function getActivityDescription(log: RawActivity): string {
  const details = log.details;

  if (log.entity === "competition") {
    const name =
      typeof details?.name === "string" && details.name
        ? details.name
        : "a competition";

    const shortName =
      typeof details?.short_name === "string" && details.short_name
        ? ` (${details.short_name})`
        : "";

    switch (log.action.toLowerCase()) {
      case "created":
        return `Created competition ${name}${shortName}`;

      case "updated":
        return `Updated competition ${name}${shortName}`;

      case "deleted":
        return `Deleted competition ${name}${shortName}`;

      default:
        return `${log.action} competition ${name}${shortName}`;
    }
  }

  if (log.entity === "club") {
    const name = typeof details?.name === "string" ? details.name : "a club";
    const shortName =
      typeof details?.short_name === "string" && details.short_name
        ? ` (${details.short_name})`
        : "";

    switch (log.action.toLowerCase()) {
      case "created":
        return `Added club ${name}${shortName}`;
      case "updated":
        return `Updated club ${name}${shortName}`;
      case "deleted":
        return `Deleted club ${name}${shortName}`;
      default:
        return `${log.action} club ${name}${shortName}`;
    }
  }

  if (log.entity === "sponsor") {
    const name = typeof details?.name === "string" ? details.name : "a sponsor";
    const category =
      typeof details?.category === "string" ? ` (${details.category})` : "";

    switch (log.action.toLowerCase()) {
      case "created":
        return `Added sponsor ${name}${category}`;
      case "updated":
        return `Updated sponsor ${name}${category}`;
      case "deleted":
        return `Deleted sponsor ${name}${category}`;
      default:
        return `${log.action} sponsor ${name}${category}`;
    }
  }

  // existing player handling...
  const firstName =
    typeof details?.first_name === "string" ? details.first_name : "";
  const lastName =
    typeof details?.last_name === "string" ? details.last_name : "";
  const playerName = `${firstName} ${lastName}`.trim();
  const squadNumber =
    typeof details?.squad_number === "number"
      ? ` (#${details.squad_number})`
      : "";

  if (log.entity === "player") {
    const name = playerName || "a player";

    switch (log.action.toLowerCase()) {
      case "created":
        return `Added player ${name}${squadNumber}`;
      case "deleted":
        return `Deleted player ${name}${squadNumber}`;
      case "updated":
        return `Updated player ${name}${squadNumber}`;
      default:
        return `${log.action} player ${name}${squadNumber}`;
    }
  }

  return `${log.action} ${log.entity.replaceAll("_", " ")}`;
}

async function getFormattedActivity(raw: RawActivity[]): Promise<Activity[]> {
  const now = Date.now();

  return raw.map((log) => ({
    id: log.id,
    action: log.action,
    entity: log.entity,
    description: getActivityDescription(log),
    time: formatRelativeTime(log.createdAt, now),
    user: log.user,
  }));
}

export async function getRecentActivity(): Promise<Activity[]> {
  const raw = await getRawActivity();
  return getFormattedActivity(raw);
}

// Pure function: takes the "now" value as an argument instead of reading
// it itself. This makes it deterministic and easy to test.
function formatRelativeTime(dateString: string, nowMs: number): string {
  const date = new Date(dateString);
  const diffMs = nowMs - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
