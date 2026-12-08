'use client'

import { motion } from 'framer-motion'
import {
  Users,
  Calendar,
  Trophy,
  Newspaper,
  User,
  Shield,
  TrendingUp,
  TrendingDown,
  Target,
  Award,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

interface Stat {
  name: string
  value: string
  change: string
  changeType: 'increase' | 'decrease' | 'neutral'
  icon: React.ElementType
  color: string
  bgColor: string
}

interface Match {
  id: number
  homeTeam: string
  awayTeam: string
  score?: string
  time?: string
  competition: string
  date: string
  status: string
}

interface TopScorer {
  rank: number
  name: string
  goals: number
  assists: number
  position: string
}

interface Activity {
  id: number
  action: string
  entity: string
  time: string
  user: string
}

const stats: Stat[] = [
  { name: 'Total Players', value: '28', change: '+3', changeType: 'increase', icon: Users, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
  { name: 'First Team', value: '22', change: '0', changeType: 'neutral', icon: Award, color: 'text-purple-500', bgColor: 'bg-purple-500/10' },
  { name: 'Upcoming Matches', value: '8', change: '-2', changeType: 'decrease', icon: Calendar, color: 'text-green-500', bgColor: 'bg-green-500/10' },
  { name: 'Matches Played', value: '15', change: '+5', changeType: 'increase', icon: Trophy, color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
  { name: 'Wins', value: '10', change: '+4', changeType: 'increase', icon: TrendingUp, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { name: 'Draws', value: '3', change: '+1', changeType: 'increase', icon: Target, color: 'text-amber-500', bgColor: 'bg-amber-500/10' },
  { name: 'Losses', value: '2', change: '0', changeType: 'neutral', icon: TrendingDown, color: 'text-red-500', bgColor: 'bg-red-500/10' },
  { name: 'Goals Scored', value: '34', change: '+12', changeType: 'increase', icon: Award, color: 'text-pink-500', bgColor: 'bg-pink-500/10' },
  { name: 'News Articles', value: '42', change: '+8', changeType: 'increase', icon: Newspaper, color: 'text-cyan-500', bgColor: 'bg-cyan-500/10' },
  { name: 'Pending Memberships', value: '12', change: '+5', changeType: 'increase', icon: User, color: 'text-indigo-500', bgColor: 'bg-indigo-500/10' },
  { name: 'Active Sponsors', value: '8', change: '+2', changeType: 'increase', icon: Shield, color: 'text-yellow-500', bgColor: 'bg-yellow-500/10' },
  { name: 'Academy Players', value: '45', change: '+10', changeType: 'increase', icon: Users, color: 'text-teal-500', bgColor: 'bg-teal-500/10' },
]

const recentMatches: Match[] = [
  { id: 1, homeTeam: 'Sankara Nationals', awayTeam: 'London City FC', score: '4-0', competition: 'Premier League', date: '2024-09-21', status: 'completed' },
  { id: 2, homeTeam: 'Thames United', awayTeam: 'Sankara Nationals', score: '0-2', competition: 'Premier League', date: '2024-09-14', status: 'completed' },
  { id: 3, homeTeam: 'Sankara Nationals', awayTeam: 'Royal Kensington', score: '2-2', competition: 'Premier League', date: '2024-08-31', status: 'completed' },
  { id: 4, homeTeam: 'Westminster Wanderers', awayTeam: 'Sankara Nationals', score: '1-3', competition: 'Premier League', date: '2024-08-24', status: 'completed' },
  { id: 5, homeTeam: 'Sankara Nationals', awayTeam: 'London City FC', score: '3-1', competition: 'Premier League', date: '2024-08-17', status: 'completed' },
]

const upcomingMatches: Match[] = [
  { id: 1, homeTeam: 'Thames United', awayTeam: 'Sankara Nationals', time: '15:00', competition: 'Premier League', date: '2025-01-18', status: 'upcoming' },
  { id: 2, homeTeam: 'Sankara Nationals', awayTeam: 'Royal Kensington', time: '17:30', competition: 'Premier League', date: '2025-01-25', status: 'upcoming' },
  { id: 3, homeTeam: 'Sankara Nationals', awayTeam: 'Westminster Wanderers', time: '19:45', competition: 'FA Cup', date: '2025-02-08', status: 'upcoming' },
]

const topScorers: TopScorer[] = [
  { rank: 1, name: 'Gabriel Jesus', goals: 12, assists: 4, position: 'FWD' },
  { rank: 2, name: 'Bukayo Saka', goals: 8, assists: 9, position: 'MID' },
  { rank: 3, name: 'Gabriel Martinelli', goals: 7, assists: 5, position: 'MID' },
  { rank: 4, name: 'Martin Ødegaard', goals: 5, assists: 11, position: 'MID' },
  { rank: 5, name: 'Eddie Nketiah', goals: 4, assists: 1, position: 'FWD' },
]

const recentActivity: Activity[] = [
  { id: 1, action: 'Created new player', entity: 'James Hartley', time: '10 min ago', user: 'Admin User' },
  { id: 2, action: 'Updated match result', entity: 'SNK 4-0 LCY', time: '25 min ago', user: 'Team Manager' },
  { id: 3, action: 'Published article', entity: 'New Academy Partnership', time: '1 hour ago', user: 'Media Manager' },
  { id: 4, action: 'Approved membership', entity: 'John Smith - Adult', time: '2 hours ago', user: 'Membership Officer' },
  { id: 5, action: 'Added sponsor', entity: 'Emirates - Platinum', time: '3 hours ago', user: 'Club Admin' },
  { id: 6, action: 'Created fixture', entity: 'SNK vs RKN - 25 Jan', time: '4 hours ago', user: 'Team Manager' },
]

function StatCard({ stat, index }: { stat: Stat; index: number }) {
  const Icon = stat.icon
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
    >
      <Card padding="md">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-text-secondary">{stat.name}</p>
            <p className="mt-1 text-3xl font-bold text-text-primary">{stat.value}</p>
            <div className="mt-2 flex items-center gap-1">
              <span className={cn(
                'text-sm font-medium',
                stat.changeType === 'increase' && 'text-success',
                stat.changeType === 'decrease' && 'text-error',
                stat.changeType === 'neutral' && 'text-text-muted'
              )}>
                {stat.changeType === 'increase' ? '↑' : stat.changeType === 'decrease' ? '↓' : '→'} {stat.change}
              </span>
              <span className="text-xs text-text-muted">vs last month</span>
            </div>
          </div>
          <div className={cn('p-3 rounded-xl', stat.bgColor)}>
            <Icon className={cn('w-6 h-6', stat.color)} />
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

function MatchRow({ match, isUpcoming }: { match: Match; isUpcoming?: boolean }) {
  const getStatusBadge = (status: string) => (
    <Badge variant="status" status={status} className="text-xs">
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  )

  return (
    <div className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
      <div className="flex items-center gap-4">
        <div className="text-center w-20">
          <p className="font-medium text-text-primary text-sm">{match.homeTeam}</p>
          <p className="text-xs text-text-muted">{isUpcoming ? match.time : match.score}</p>
        </div>
        <div className="text-center w-12 text-text-muted">
          <span className="text-sm font-medium">{isUpcoming ? 'vs' : match.score}</span>
        </div>
        <div className="text-center w-20 text-right">
          <p className="font-medium text-text-primary text-sm">{match.awayTeam}</p>
          <p className="text-xs text-text-muted">{match.competition}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm text-text-muted">{match.date}</span>
        {getStatusBadge(match.status)}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-text-secondary mt-1">Overview of club performance and key metrics</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Export Report</Button>
          <Button variant="primary">Refresh Data</Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <StatCard key={stat.name} stat={stat} index={index} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Match Performance Chart */}
        <Card padding="lg">
          <CardHeader>
            <CardTitle>Match Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-end justify-around gap-2">
              {[
                { label: 'Aug', wins: 3, draws: 1, losses: 0 },
                { label: 'Sep', wins: 2, draws: 1, losses: 1 },
                { label: 'Oct', wins: 2, draws: 0, losses: 1 },
                { label: 'Nov', wins: 1, draws: 1, losses: 1 },
                { label: 'Dec', wins: 2, draws: 0, losses: 0 },
                { label: 'Jan', wins: 0, draws: 0, losses: 0 },
              ].map((month, i) => (
                <div key={month.label} className="flex-1 flex flex-col items-center gap-2">
                  <div className="flex gap-1 w-full h-40 items-end">
                    <div className="flex-1 bg-success/20 rounded-t" style={{ height: `${month.wins * 15}%` }} />
                    <div className="flex-1 bg-warning/20 rounded-t" style={{ height: `${month.draws * 15}%` }} />
                    <div className="flex-1 bg-error/20 rounded-t" style={{ height: `${month.losses * 15}%` }} />
                  </div>
                  <span className="text-xs text-text-muted">{month.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-center gap-4 text-sm">
              <div className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-success/20" /> Wins</div>
              <div className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-warning/20" /> Draws</div>
              <div className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-error/20" /> Losses</div>
            </div>
          </CardContent>
        </Card>

        {/* Goals Chart */}
        <Card padding="lg">
          <CardHeader>
            <CardTitle>Goals Scored Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 relative">
              <svg viewBox="0 0 400 200" className="w-full h-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="goalsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e94560" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#e94560" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M20,160 L80,120 L140,140 L200,80 L260,100 L320,60 L380,40"
                  stroke="#e94560"
                  strokeWidth="2"
                  fill="url(#goalsGradient)"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {[20, 80, 140, 200, 260, 320, 380].map((x, i) => (
                  <circle key={i} cx={x} cy={[160, 120, 140, 80, 100, 60, 40][i]} r="4" fill="#e94560" />
                ))}
              </svg>
              <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-text-muted px-2">
                <span>Aug</span>
                <span>Sep</span>
                <span>Oct</span>
                <span>Nov</span>
                <span>Dec</span>
                <span>Jan</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Matches & Upcoming */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="px-6 py-4 border-b border-border">
            <CardTitle>Recent Matches</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {recentMatches.map((match) => (
              <MatchRow key={match.id} match={match} />
            ))}
            <div className="p-4 border-t border-border">
              <Button variant="ghost" className="w-full">
                <a href="/admin/matches">View All Matches</a>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-6 py-4 border-b border-border">
            <CardTitle>Upcoming Fixtures</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {upcomingMatches.map((match) => (
              <MatchRow key={match.id} match={match} isUpcoming />
            ))}
            <div className="p-4 border-t border-border">
              <Button variant="ghost" className="w-full">
                <a href="/admin/matches">View All Fixtures</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Scorers & Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card padding="lg">
          <CardHeader>
            <CardTitle>Top Scorers</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-3">
              {topScorers.map((player) => (
                <div key={player.name} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-secondary/20 text-secondary flex items-center justify-center font-bold text-sm">
                    {player.rank}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-text-primary truncate">{player.name}</p>
                    <p className="text-xs text-text-muted">{player.position} &bull; {player.assists}A</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-text-primary">{player.goals}G</p>
                    <p className="text-xs text-text-muted">Goals</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card padding="lg">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 hover:bg-background-tertiary/50 rounded-lg transition-colors">
                  <div className="w-2 h-2 mt-2 rounded-full bg-secondary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-text-primary">
                      <span className="font-medium">{activity.user}</span> {activity.action}
                      <span className="font-medium text-secondary"> {activity.entity}</span>
                    </p>
                    <p className="text-xs text-text-muted mt-0.5">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}