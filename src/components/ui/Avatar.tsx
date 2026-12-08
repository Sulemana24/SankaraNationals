'use client'

import { HTMLAttributes, forwardRef, useMemo } from 'react'
import React from 'react'
import { cn, getInitials, generateAvatarColor } from '@/lib/utils'

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string | null
  alt?: string
  name?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  shape?: 'circle' | 'square'
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, name, size = 'md', shape = 'circle', ...props }, ref) => {
    const sizes = {
      xs: 'w-6 h-6 text-[0.625rem]',
      sm: 'w-8 h-8 text-[0.75rem]',
      md: 'w-10 h-10 text-[0.875rem]',
      lg: 'w-14 h-14 text-[1.125rem]',
      xl: 'w-20 h-20 text-[1.5rem]',
      '2xl': 'w-32 h-32 text-[2.5rem]',
    }

    const shapes = {
      circle: 'rounded-full',
      square: 'rounded-lg',
    }

    const bgColor = useMemo(() => name ? generateAvatarColor(name) : 'bg-primary-light', [name])
    const initials = useMemo(() => name ? getInitials(name) : '?', [name])

    return (
      <div
        ref={ref}
        className={cn(
          'avatar inline-flex items-center justify-center font-semibold overflow-hidden',
          sizes[size],
          shapes[shape],
          className
        )}
        {...props}
      >
        {src ? (
          <img
            src={src}
            alt={alt || name || 'Avatar'}
            className="avatar-image w-full h-full object-cover"
          />
        ) : (
          <span className={cn(bgColor, 'w-full h-full flex items-center justify-center')}>
            {initials}
          </span>
        )}
      </div>
    )
  }
)

Avatar.displayName = 'Avatar'

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  max?: number
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ className, children, max, size = 'md', ...props }, ref) => {
    const childrenArray = React.Children.toArray(children)
    const visibleChildren = max ? childrenArray.slice(0, max) : childrenArray
    const remainingCount = max && childrenArray.length > max ? childrenArray.length - max : 0

    return (
      <div
        ref={ref}
        className={cn('avatar-group flex -space-x-2', className)}
        {...props}
      >
        {visibleChildren.map((child, index) =>
          React.isValidElement(child)
            ? React.cloneElement(child as React.ReactElement<any>, {
                key: child.key ?? index,
                size,
              })
            : child
        )}
        {remainingCount > 0 && (
          <div
            className={cn(
              'avatar flex items-center justify-center border-2 border-background font-semibold',
              size === 'xs' && 'w-6 h-6 text-[0.625rem]',
              size === 'sm' && 'w-8 h-8 text-[0.75rem]',
              size === 'md' && 'w-10 h-10 text-[0.875rem]',
              size === 'lg' && 'w-14 h-14 text-[1.125rem]',
              size === 'xl' && 'w-20 h-20 text-[1.5rem]',
              size === '2xl' && 'w-32 h-32 text-[2.5rem]',
            )}
          >
            +{remainingCount}
          </div>
        )}
      </div>
    )
  }
)

AvatarGroup.displayName = 'AvatarGroup'