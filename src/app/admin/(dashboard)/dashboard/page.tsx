import { Suspense } from "react";
import DashboardActions from "./dashboard-actions";
import StatCard from "./stat-card";
import { connection } from "next/server";
import Link from "next/link";
import { ArrowUpRight, Clock, ChevronRight } from "lucide-react";
import {
  getDashboardStats,
  getDashboardMatches,
  getTopScorers,
  getRecentActivity,
} from "@/lib/data/dashboard-server";

interface Stat {
  name: string;
  value: string;
  change: string;
  changeType: "increase" | "decrease" | "neutral";
  iconName: string;
  comparisonLabel: string;
}

interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  score?: string;
  time?: string;
  competition: string;
  date: string;
  status: string;
}

function Panel({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
        {action && <>{action}</>}
      </div>
      <div>{children}</div>
    </section>
  );
}

function MatchRow({
  match,
  isUpcoming = false,
}: {
  match: Match;
  isUpcoming?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 border-b border-slate-100 px-5 py-4 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <div className="min-w-0 flex-1 text-right">
          <p className="truncate text-sm font-semibold text-slate-800">
            {match.homeTeam}
          </p>
        </div>

        <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-lg bg-slate-50 px-2 py-2">
          <span className="text-sm font-bold text-[#02167f]">
            {isUpcoming ? "VS" : match.score}
          </span>
          {isUpcoming && (
            <span className="mt-0.5 text-[10px] font-medium text-slate-500">
              {match.time}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-800">
            {match.awayTeam}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <span className="text-xs text-slate-500">{match.competition}</span>
        <span
          className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            isUpcoming
              ? "bg-[#ffd014]/25 text-[#02167f]"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {isUpcoming ? "Upcoming" : match.date}
        </span>
      </div>
    </div>
  );
}

async function DashboardStats() {
  const stats = await getDashboardStats();

  const statData: Stat[] = [
    {
      name: "Total Players",
      value: stats.totalPlayers.toString(),
      ...stats.changes.totalPlayers,
      iconName: "Users",
      comparisonLabel: stats.comparisonLabel,
    },
    /*   {
      name: "First Team",
      value: stats.firstTeam.toString(),
      ...stats.changes.firstTeam,
      iconName: "Award",
      comparisonLabel: stats.comparisonLabel,
    }, */
    {
      name: "Upcoming Matches",
      value: stats.upcomingMatches.toString(),
      ...stats.changes.upcomingMatches,
      iconName: "Calendar",
      comparisonLabel: stats.comparisonLabel,
    },
    {
      name: "Matches Played",
      value: stats.matchesPlayed.toString(),
      ...stats.changes.matchesPlayed,
      iconName: "Trophy",
      comparisonLabel: stats.comparisonLabel,
    },
    {
      name: "Wins",
      value: stats.wins.toString(),
      ...stats.changes.wins,
      iconName: "TrendingUp",
      comparisonLabel: stats.comparisonLabel,
    },
    {
      name: "Draws",
      value: stats.draws.toString(),
      ...stats.changes.draws,
      iconName: "Target",
      comparisonLabel: stats.comparisonLabel,
    },
    {
      name: "Losses",
      value: stats.losses.toString(),
      ...stats.changes.losses,
      iconName: "TrendingDown",
      comparisonLabel: stats.comparisonLabel,
    },
    {
      name: "Goals Scored",
      value: stats.goalsScored.toString(),
      ...stats.changes.goalsScored,
      iconName: "Award",
      comparisonLabel: stats.comparisonLabel,
    },
    {
      name: "News Articles",
      value: stats.newsArticles.toString(),
      ...stats.changes.newsArticles,
      iconName: "Newspaper",
      comparisonLabel: stats.comparisonLabel,
    },
    {
      name: "Pending Memberships",
      value: stats.pendingMemberships.toString(),
      ...stats.changes.pendingMemberships,
      iconName: "User",
      comparisonLabel: stats.comparisonLabel,
    },
    {
      name: "Active Sponsors",
      value: stats.activeSponsors.toString(),
      ...stats.changes.activeSponsors,
      iconName: "Shield",
      comparisonLabel: stats.comparisonLabel,
    },
    /*  {
      name: "Academy Players",
      value: stats.academyPlayers.toString(),
      ...stats.changes.academyPlayers,
      iconName: "Users",
      comparisonLabel: stats.comparisonLabel,
    }, */
  ];

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Club at a glance
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">Key club statistics</p>
        </div>
        <span className="rounded-full bg-[#ffd014]/25 px-3 py-1 text-[11px] font-bold text-[#02167f]">
          LIVE DATA
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {statData.map((stat, index) => (
          <StatCard key={stat.name} stat={stat} index={index} />
        ))}
      </div>
    </section>
  );
}

async function DashboardMatches() {
  const { recentMatches, upcomingMatches } = await getDashboardMatches();

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6 2xl:grid-cols-2">
      <Panel
        title="Recent Matches"
        action={
          <Link
            href="/admin/fixtures"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#02167f] hover:underline"
          >
            View all <ChevronRight size={15} />
          </Link>
        }
      >
        <div>
          {recentMatches.map((match) => (
            <MatchRow key={match.id} match={match} />
          ))}
        </div>
      </Panel>

      <Panel
        title="Upcoming Fixtures"
        action={
          <Link
            href="/admin/fixtures"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#02167f] hover:underline"
          >
            View all <ChevronRight size={15} />
          </Link>
        }
      >
        <div>
          {upcomingMatches.map((match) => (
            <MatchRow key={match.id} match={match} isUpcoming />
          ))}
        </div>
      </Panel>
    </div>
  );
}

async function DashboardTopScorers() {
  const topScorers = await getTopScorers();

  return (
    <Panel title="Top Scorers">
      <div className="divide-y divide-slate-100 px-5 sm:px-6">
        {topScorers.map((player) => (
          <div key={player.name} className="flex items-center gap-4 py-4">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                player.rank === 1
                  ? "bg-[#ffd014] text-[#02167f]"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {player.rank}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800">
                {player.name}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {player.position} · {player.assists} assists
              </p>
            </div>

            <div className="text-right">
              <p className="text-lg font-extrabold text-[#02167f]">
                {player.goals}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                Goals
              </p>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

async function DashboardActivity() {
  const recentActivity = await getRecentActivity();

  return (
    <Panel title="Recent Activity">
      <div className="divide-y divide-slate-100 px-5 sm:px-6">
        {recentActivity.map((activity) => (
          <div key={activity.id} className="flex gap-3 py-4">
            <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ffd014]/20 text-[#02167f]">
              <Clock size={15} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm leading-6 text-slate-700">
                <span className="font-semibold text-slate-900">
                  {activity.description}
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {activity.time} · By {activity.user}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

async function DashboardCharts() {
  const performance = [
    { label: "Aug", wins: 3, draws: 1, losses: 0 },
    { label: "Sep", wins: 2, draws: 1, losses: 1 },
    { label: "Oct", wins: 2, draws: 0, losses: 1 },
    { label: "Nov", wins: 1, draws: 1, losses: 1 },
    { label: "Dec", wins: 2, draws: 0, losses: 0 },
    { label: "Jan", wins: 0, draws: 0, losses: 0 },
  ];

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6 2xl:grid-cols-2">
      <Panel title="Match Performance">
        <div className="p-5 sm:p-6">
          <div className="flex h-52 items-end justify-between gap-3 sm:h-60 sm:gap-6">
            {performance.map((month) => {
              const total = month.wins + month.draws + month.losses;

              return (
                <div
                  key={month.label}
                  className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-3"
                >
                  <div className="flex h-full w-full max-w-12 items-end justify-center gap-1">
                    <div
                      className="flex-1 rounded-t-sm bg-[#02167f]"
                      style={{ height: `${(month.wins / 4) * 100}%` }}
                      title={`${month.wins} wins`}
                    />
                    <div
                      className="flex-1 rounded-t-sm bg-[#ffd014]"
                      style={{ height: `${(month.draws / 4) * 100}%` }}
                      title={`${month.draws} draws`}
                    />
                    <div
                      className="flex-1 rounded-t-sm bg-slate-300"
                      style={{ height: `${(month.losses / 4) * 100}%` }}
                      title={`${month.losses} losses`}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {month.label}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {total} played
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-5 border-t border-slate-100 pt-4">
            {[
              { label: "Wins", color: "bg-[#02167f]" },
              { label: "Draws", color: "bg-[#ffd014]" },
              { label: "Losses", color: "bg-slate-300" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-sm ${item.color}`} />
                <span className="text-xs text-slate-500">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <Panel title="Goals Scored Over Time">
        <div className="p-5 sm:p-6">
          <div className="relative h-60 w-full">
            <svg
              viewBox="0 0 400 200"
              className="h-full w-full overflow-visible"
              preserveAspectRatio="none"
              role="img"
              aria-label="Goals scored trend chart"
            >
              <defs>
                <linearGradient id="goalsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#02167f" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#02167f" stopOpacity="0" />
                </linearGradient>
              </defs>

              {[40, 80, 120, 160].map((y) => (
                <line
                  key={y}
                  x1="10"
                  y1={y}
                  x2="390"
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 5"
                />
              ))}

              <path
                d="M20,160 L80,120 L140,140 L200,80 L260,100 L320,60 L380,40 L380,180 L20,180 Z"
                fill="url(#goalsGradient)"
              />
              <path
                d="M20,160 L80,120 L140,140 L200,80 L260,100 L320,60 L380,40"
                stroke="#02167f"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {[20, 80, 140, 200, 260, 320, 380].map((x, i) => (
                <circle
                  key={x}
                  cx={x}
                  cy={[160, 120, 140, 80, 100, 60, 40][i]}
                  r="4"
                  fill="#ffd014"
                  stroke="#02167f"
                  strokeWidth="2"
                />
              ))}
            </svg>

            <div className="absolute -bottom-1 left-0 right-0 flex justify-between px-1">
              {["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"].map((month) => (
                <span key={month} className="text-[11px] text-slate-500">
                  {month}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}

export default async function DashboardPage() {
  await connection();

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-7 pb-8 sm:space-y-8">
      {/* Page heading */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1 w-7 rounded-full bg-[#ffd014]" />
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#02167f]">
              Club administration
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">
            Monitor club performance and manage your football operations.
          </p>
        </div>

        <DashboardActions />
      </div>

      {/* Statistics */}
      <Suspense fallback={<div className="h-64 animate-pulse bg-slate-50" />}>
        <DashboardStats />
      </Suspense>

      {/* Charts */}
      <Suspense fallback={<div className="h-96 animate-pulse bg-slate-50" />}>
        <DashboardCharts />
      </Suspense>

      {/* Matches */}
      <Suspense fallback={<div className="h-64 animate-pulse bg-slate-50" />}>
        <DashboardMatches />
      </Suspense>

      {/* Top scorers and activity */}
      <div className="grid min-w-0 grid-cols-1 gap-6 2xl:grid-cols-2">
        <Suspense fallback={<div className="h-64 animate-pulse bg-slate-50" />}>
          <DashboardTopScorers />
        </Suspense>

        <Suspense fallback={<div className="h-64 animate-pulse bg-slate-50" />}>
          <DashboardActivity />
        </Suspense>
      </div>

      {/* Bottom note */}
      <div className="flex flex-col gap-2 rounded-2xl border border-[#02167f]/10 bg-[#02167f]/[0.035] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-sm font-bold text-[#02167f]">
            Keep your club information up to date.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Manage your players, fixtures, results and club news from the admin
            panel.
          </p>
        </div>
        <Link
          href="/admin/players"
          className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#02167f] hover:underline"
        >
          Manage players <ArrowUpRight size={16} />
        </Link>
      </div>
    </div>
  );
}
