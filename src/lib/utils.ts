import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const d = new Date(date)
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  })
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':')
  const hour = parseInt(hours, 10)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 || 12
  return `${hour12}:${minutes} ${ampm}`
}

export function formatDateTime(date: string, time: string): string {
  return `${formatDate(date)} at ${formatTime(time)}`
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function calculateAge(dateOfBirth: string): number {
  const today = new Date()
  const birth = new Date(dateOfBirth)
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  return age
}

export function getPositionLabel(position: string): string {
  const labels: Record<string, string> = {
    GK: 'Goalkeeper',
    DEF: 'Defender',
    MID: 'Midfielder',
    FWD: 'Forward',
  }
  return labels[position] || position
}

export function getPositionColor(position: string): string {
  const colors: Record<string, string> = {
    GK: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    DEF: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    MID: 'bg-green-500/20 text-green-400 border-green-500/30',
    FWD: 'bg-red-500/20 text-red-400 border-red-500/30',
  }
  return colors[position] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: 'bg-green-500/20 text-green-400 border-green-500/30',
    injured: 'bg-red-500/20 text-red-400 border-red-500/30',
    suspended: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    transferred: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    loaned: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    upcoming: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    live: 'bg-red-500/20 text-red-400 border-red-500/30 animate-pulse',
    completed: 'bg-green-500/20 text-green-400 border-green-500/30',
    postponed: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    cancelled: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    draft: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    published: 'bg-green-500/20 text-green-400 border-green-500/30',
    scheduled: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    approved: 'bg-green-500/20 text-green-400 border-green-500/30',
    rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
    expired: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  }
  return colors[status] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'
}

export function getMatchStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    upcoming: 'Upcoming',
    live: 'Live',
    completed: 'Completed',
    postponed: 'Postponed',
    cancelled: 'Cancelled',
  }
  return labels[status] || status
}

export function formatScore(homeScore: number | null, awayScore: number | null): string {
  if (homeScore === null || awayScore === null) return 'vs'
  return `${homeScore} - ${awayScore}`
}

export function getCompetitionTypeColor(type: string): string {
  const colors: Record<string, string> = {
    league: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    cup: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    international: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    friendly: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  }
  return colors[type] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'
}

export function getSponsorTierColor(tier: string): string {
  const colors: Record<string, string> = {
    platinum: 'bg-gradient-to-r from-gray-300 to-gray-600 text-white',
    gold: 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white',
    silver: 'bg-gradient-to-r from-gray-200 to-gray-400 text-gray-900',
    bronze: 'bg-gradient-to-r from-amber-600 to-amber-800 text-white',
  }
  return colors[tier] || 'bg-gray-500 text-white'
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text
  return text.slice(0, length).trim() + '...'
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function generateAvatarColor(name: string): string {
  const colors = [
    'bg-red-500',
    'bg-orange-500',
    'bg-amber-500',
    'bg-green-500',
    'bg-emerald-500',
    'bg-teal-500',
    'bg-cyan-500',
    'bg-sky-500',
    'bg-blue-500',
    'bg-indigo-500',
    'bg-violet-500',
    'bg-purple-500',
    'bg-fuchsia-500',
    'bg-pink-500',
    'bg-rose-500',
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}