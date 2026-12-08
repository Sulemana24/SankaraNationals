'use client'

import { Fragment, forwardRef, useRef, useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { ChevronDown, X } from 'lucide-react'

export interface DropdownProps {
  trigger: React.ReactNode
  content: React.ReactNode
  align?: 'left' | 'right'
  className?: string
}

export const Dropdown = forwardRef<HTMLDivElement, DropdownProps>(
  ({ className, trigger, content, align = 'right', ...props }, ref) => {
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          setIsOpen(false)
        }
      }

      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
      <div
        ref={dropdownRef}
        className={cn('relative inline-block', className)}
        {...props}
      >
        <div onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-1">
          {trigger}
          <ChevronDown className={cn('w-4 h-4 text-text-muted transition-transform', isOpen && 'rotate-180')} />
        </div>

        {isOpen && (
          <Fragment>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <div
              className={cn(
                'dropdown-menu z-50 absolute top-full mt-1.5 min-w-[180px]',
                align === 'right' ? 'right-0' : 'left-0'
              )}
              role="menu"
            >
              {content}
            </div>
          </Fragment>
        )}
      </div>
    )
  }
)

Dropdown.displayName = 'Dropdown'

export interface DropdownItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode
  danger?: boolean
}

export const DropdownItem = forwardRef<HTMLButtonElement, DropdownItemProps>(
  ({ className, icon, danger, children, onClick, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'dropdown-item w-full',
        danger && 'dropdown-item-danger',
        className
      )}
      onClick={(e) => {
        onClick?.(e)
      }}
      {...props}
      role="menuitem"
    >
      {icon && <span className="w-4 h-4 flex-shrink-0">{icon}</span>}
      <span className="flex-1">{children}</span>
    </button>
  )
)

DropdownItem.displayName = 'DropdownItem'

export interface DropdownSeparatorProps extends React.HTMLAttributes<HTMLDivElement> {}

export const DropdownSeparator = forwardRef<HTMLDivElement, DropdownSeparatorProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('h-px bg-border my-1', className)}
      {...props}
      role="separator"
    />
  )
)

DropdownSeparator.displayName = 'DropdownSeparator'