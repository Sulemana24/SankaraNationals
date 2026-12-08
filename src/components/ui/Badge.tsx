'use client'

import { HTMLAttributes, forwardRef } from 'react'
import { cn, getStatusColor } from '@/lib/utils'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'status' | 'position' | 'tier'
  status?: string
  position?: string
  tier?: string
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', status, position, tier, children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full'

    const variants = {
      default: 'bg-background-tertiary text-text-secondary border border-border',
      status: status ? getStatusColor(status) : 'bg-background-tertiary text-text-secondary border border-border',
      position: position ? getPositionColor(position) : 'bg-background-tertiary text-text-secondary border border-border',
      tier: tier ? getSponsorTierColor(tier) : 'bg-background-tertiary text-text-secondary border border-border',
    }

    return (
      <span
        ref={ref}
        className={cn(baseStyles, variants[variant], className)}
        {...props}
      >
        {children}
      </span>
    )
  }
)

Badge.displayName = 'Badge'

function getPositionColor(position: string): string {
  const colors: Record<string, string> = {
    GK: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    DEF: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    MID: 'bg-green-500/20 text-green-400 border-green-500/30',
    FWD: 'bg-red-500/20 text-red-400 border-red-500/30',
  }
  return colors[position] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'
}

function getSponsorTierColor(tier: string): string {
  const colors: Record<string, string> = {
    platinum: 'bg-gradient-to-r from-gray-300 to-gray-600 text-white',
    gold: 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white',
    silver: 'bg-gradient-to-r from-gray-200 to-gray-400 text-gray-900',
    bronze: 'bg-gradient-to-r from-amber-600 to-amber-800 text-white',
  }
  return colors[tier] || 'bg-gray-500 text-white'
}