'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Users,
  Calendar,
  Trophy,
  Newspaper,
  User,
  Shield,
  Store,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Bell,
  ShieldCheck,
  UserCheck,
  Image,
  Database,
  Globe,
  Lock,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { Dropdown, DropdownItem, DropdownSeparator } from '@/components/ui/Dropdown'

const adminNavigation = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Players', href: '/admin/players', icon: Users },
  { name: 'Matches', href: '/admin/matches', icon: Calendar },
  { name: 'Competitions', href: '/admin/competitions', icon: Trophy },
  { name: 'News', href: '/admin/news', icon: Newspaper },
  { name: 'Membership', href: '/admin/membership', icon: User },
  { name: 'Sponsors', href: '/admin/sponsors', icon: Shield },
  { name: 'Media', href: '/admin/media', icon: Store },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'New membership application', message: 'John Smith applied for Adult Membership', time: '2 min ago', unread: true },
    { id: 2, title: 'Match result recorded', message: 'SNK 4-0 LCY has been confirmed', time: '15 min ago', unread: true },
    { id: 3, title: 'Player injury update', message: 'William Saliba listed as doubtful', time: '1 hour ago', unread: false },
  ])

  const unreadCount = notifications.filter(n => n.unread).length

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence mode="wait">
        <motion.aside
          initial={{ x: -280 }}
          animate={{ x: isMobileSidebarOpen ? 0 : -280 }}
          exit={{ x: -280 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed top-0 left-0 z-50 w-72 h-screen bg-background-secondary border-r border-border md:translate-x-0 md:static md:h-auto md:z-auto"
          role="navigation"
          aria-label="Admin navigation"
        >
          <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="flex items-center gap-3 p-6 border-b border-border">
              <Link href="/admin/dashboard" className="flex items-center gap-2" aria-label="Admin Dashboard">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-secondary to-accent flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <span className="font-display font-bold text-xl text-text-primary">Sankara Admin</span>
              </Link>
              <button
                className="ml-auto md:hidden p-2 text-text-secondary hover:text-text-primary"
                onClick={() => setIsMobileSidebarOpen(false)}
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Main admin menu">
              {adminNavigation.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href))
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                      isActive
                        ? 'bg-secondary text-secondary-foreground'
                        : 'text-text-secondary hover:text-text-primary hover:bg-background-tertiary'
                    )}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setIsMobileSidebarOpen(false)}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>

            {/* Bottom Section */}
            <div className="p-4 border-t border-border space-y-2">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-background-tertiary transition-all"
              >
                <Globe className="w-5 h-5" />
                View Website
              </Link>
              <Button variant="ghost" className="w-full justify-start" onClick={() => setIsSidebarOpen(true)}>
                <LogOut className="w-5 h-5 mr-3" />
                Sign Out
              </Button>
            </div>
          </div>
        </motion.aside>
      </AnimatePresence>

      {/* Main Content */}
      <div className="md:ml-72 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border">
          <div className="container-custom">
            <div className="flex h-16 items-center justify-between">
              {/* Mobile Menu Button */}
              <button
                className="md:hidden p-2 text-text-secondary hover:text-text-primary"
                onClick={() => setIsMobileSidebarOpen(true)}
                aria-label="Open menu"
                aria-expanded={isMobileSidebarOpen}
                aria-controls="mobile-sidebar"
              >
                <Menu className="w-6 h-6" />
              </button>

              {/* Page Title */}
              <div className="flex-1 md:ml-4">
                <h1 className="text-xl font-bold text-text-primary">
                  {adminNavigation.find(item => pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href)))?.name || 'Dashboard'}
                </h1>
              </div>

              {/* Top Bar Actions */}
              <div className="flex items-center gap-3">
                {/* Notifications */}
                <Dropdown
                  trigger={
                    <Button variant="ghost" size="icon" className="relative">
                      <Bell className="w-5 h-5 text-text-secondary" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-error text-[10px] font-bold rounded-full flex items-center justify-center">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </Button>
                  }
                  content={
                    <>
                      <div className="p-3 border-b border-border flex items-center justify-between">
                        <h3 className="font-semibold text-text-primary">Notifications</h3>
                        {unreadCount > 0 && (
                          <Button variant="ghost" size="sm" onClick={() => setNotifications(n => n.map(item => ({ ...item, unread: false })))}>
                            Mark all read
                          </Button>
                        )}
                      </div>
                      <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-text-muted">No notifications</div>
                        ) : (
                          notifications.map((notification) => (
                            <button
                              key={notification.id}
                              className={cn(
                                'w-full p-3 text-left hover:bg-background-tertiary transition-colors border-b border-border/50 last:border-0',
                                notification.unread && 'bg-secondary/5'
                              )}
                              onClick={() => setNotifications(n => n.map(item => item.id === notification.id ? { ...item, unread: false } : item))}
                            >
                              <div className="flex items-start gap-3">
                                <div className={cn('w-2 h-2 mt-2 rounded-full flex-shrink-0', notification.unread ? 'bg-secondary' : 'bg-transparent border border-border') } />
                                <div className="flex-1 min-w-0">
                                  <p className={cn('text-sm font-medium', notification.unread ? 'text-text-primary' : 'text-text-secondary')}>
                                    {notification.title}
                                  </p>
                                  <p className="text-xs text-text-muted mt-0.5 truncate">{notification.message}</p>
                                  <p className="text-xs text-text-muted mt-1">{notification.time}</p>
                                </div>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                      <div className="p-3 border-t border-border">
                        <Button variant="outline" className="w-full">
                          <Link href="/admin/notifications">View All Notifications</Link>
                        </Button>
                      </div>
                    </>
                  }
                  align="right"
                />

                {/* User Menu */}
                <Dropdown
                  trigger={
                    <Button variant="ghost" size="icon" className="relative h-10 w-10 p-0">
                      <Avatar name="Admin User" size="md" />
                    </Button>
                  }
                  content={
                    <>
                      <div className="px-3 py-2 border-b border-border">
                        <p className="font-medium text-text-primary">Admin User</p>
                        <p className="text-sm text-text-muted">Super Administrator</p>
                      </div>
                      <DropdownItem icon={<User className="w-4 h-4" />}>Profile</DropdownItem>
                      <DropdownItem icon={<Settings className="w-4 h-4" />}>Settings</DropdownItem>
                      <DropdownSeparator />
                      <DropdownItem icon={<Lock className="w-4 h-4" />}>Security</DropdownItem>
                      <DropdownItem icon={<Users className="w-4 h-4" />}>Team Management</DropdownItem>
                      <DropdownSeparator />
                      <DropdownItem icon={<LogOut className="w-4 h-4" />} danger>Sign Out</DropdownItem>
                    </>
                  }
                  align="right"
                />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="container-custom py-8" role="main">
          {children}
        </main>
      </div>
    </div>
  )
}