import { cacheLife } from "next/cache";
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
  id: number;
  action: string;
  entity: string;
  time: string;
  user: string;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();

  // Each count is an independent query; Promise.all runs them in parallel.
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
      .eq("status", "active"),

    supabase
      .from("players")
      .select("*", { count: "exact", head: true })
      .eq("status", "active")
      .eq("is_academy", true),
  ]);

  // Goals are summed from match scores, not counted as rows.
  const { data: goalRows } = await supabase
    .from("matches")
    .select("home_score, away_score");

  const goalsScoredTotal = (goalRows ?? []).reduce(
    (sum, r) => sum + (r.home_score ?? 0) + (r.away_score ?? 0),
    0,
  );

  return {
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
  id: number;
  action: string;
  entity: string;
  createdAt: string;
  user: string;
}

async function getRawActivity(): Promise<RawActivity[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("activity_logs")
    .select(
      `
      *,
      user:profiles(full_name)
    `,
    )
    .order("created_at", { ascending: false })
    .limit(6);

  if (!data) return [];

  return data.map((log) => ({
    id: log.id,
    action: log.action,
    entity: log.entity_type,
    createdAt: log.created_at,
    user: log.user?.full_name || "System",
  }));
}

async function getFormattedActivity(raw: RawActivity[]): Promise<Activity[]> {
  const now = Date.now();

  return raw.map((log) => ({
    id: log.id,
    action: log.action,
    entity: log.entity,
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
