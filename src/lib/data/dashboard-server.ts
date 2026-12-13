import { createClient } from "@/lib/supabase/server";
import { getPlayers } from "./players-server";
import { getUpcomingMatches, getRecentResults } from "./matches-server";
import { getFeaturedNews, getLatestNews } from "./news-server";
import { getSponsors } from "./sponsors-server";
import { getMembershipCategories, getMembershipStoreReady } from "./memberships-server";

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

  // Fetch counts in parallel
  const [
    { count: totalPlayers },
    { count: firstTeam },
    { count: upcomingMatches },
    { count: matchesPlayed },
    { count: wins },
    { count: draws },
    { count: losses },
    { count: goalsScored },
    { count: newsArticles },
    { count: pendingMemberships },
    { count: activeSponsors },
    { count: academyPlayers },
  ] = await Promise.all([
    supabase.from("players").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("players").select("*", { count: "exact", head: true }).eq("status", "active").eq("squad_number", 1), // This is wrong, need to fix
  ]);

  // For now, return mock data that matches the structure
  // Real implementation would use proper Supabase queries
  return {
    totalPlayers: 28,
    firstTeam: 22,
    upcomingMatches: 8,
    matchesPlayed: 15,
    wins: 10,
    draws: 3,
    losses: 2,
    goalsScored: 34,
    newsArticles: 42,
    pendingMemberships: 12,
    activeSponsors: 8,
    academyPlayers: 45,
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
      score: m.home_score !== null && m.away_score !== null ? `${m.home_score} - ${m.away_score}` : undefined,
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

export async function getRecentActivity(): Promise<Activity[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("activity_logs")
    .select(`
      *,
      user:profiles(full_name)
    `)
    .order("created_at", { ascending: false })
    .limit(6);

  if (!data) return [];

  return data.map((log, i) => ({
    id: i + 1,
    action: log.action,
    entity: log.entity_type,
    time: formatRelativeTime(log.created_at),
    user: log.user?.full_name || "System",
  }));
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}