"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import type { User as SupabaseUser, Session } from "@supabase/supabase-js";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Trophy,
  Newspaper,
  User,
  Building2,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Globe,
  Lock,
  ChevronRight,
  CalendarDays,
  ListOrdered,
  Ticket,
  Handshake,
  Images,
  ShieldCheck,
  CircleUser,
} from "lucide-react";
import Image from "next/image";
import Logo from "../../../../public/images/logoBlue.png";

import { Avatar } from "@/components/ui/Avatar";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/Dropdown";

// Create one browser client for this layout.
const supabase = createClient();

const adminNavigation = [
  {
    group: "Overview",
    items: [
      { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    group: "Club Management",
    items: [
      { name: "Clubs", href: "/admin/clubs", icon: Building2 },
      { name: "Players", href: "/admin/players", icon: Users },
      { name: "Membership", href: "/admin/membership", icon: User },
    ],
  },
  {
    group: "Football Operations",
    items: [
      { name: "Matches", href: "/admin/matches", icon: Calendar },
      { name: "Fixtures", href: "/admin/fixtures", icon: CalendarDays },
      { name: "Competitions", href: "/admin/competitions", icon: Trophy },
      { name: "League Table", href: "/admin/league-table", icon: ListOrdered },
    ],
  },
  {
    group: "Commercial",
    items: [
      { name: "Tickets", href: "/admin/tickets", icon: Ticket },
      { name: "Sponsors", href: "/admin/sponsors", icon: Handshake },
    ],
  },
  {
    group: "Media & Communications",
    items: [
      { name: "News", href: "/admin/news", icon: Newspaper },
      { name: "Media", href: "/admin/media", icon: Images },
    ],
  },
  {
    group: "System",
    items: [
      { name: "My Profile", href: "/admin/profile", icon: CircleUser },
      { name: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

type AdminProfile = {
  full_name: string | null;
  email: string;
  role: string;
  avatar_url: string | null;
};

function SidebarContent({
  pathname,
  closeMobile,
  onSignOut,
}: {
  pathname: string;
  closeMobile?: () => void;
  onSignOut: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-white">
      {/* Logo */}
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-[#02167f]/10 px-6">
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-3"
          onClick={closeMobile}
        >
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-primary">
            <Image
              src={Logo}
              alt="Sankara Nationals FC"
              width={28}
              height={28}
              className="object-contain"
            />
          </div>

          <div>
            <p className="text-lg text-[14px] font-extrabold tracking-tight text-primary-600">
              Sankara Nationals FC
            </p>
            <p className="-mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Administration
            </p>
          </div>
        </Link>

        {closeMobile && (
          <button
            onClick={closeMobile}
            className="rounded-lg p-2 text-slate-500 hover:bg-[#02167f]/5 hover:text-[#02167f] md:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-6">
        {adminNavigation.map((section) => (
          <div key={section.group}>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#b58b00]">
              {section.group}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;

                const isActive =
                  pathname === item.href ||
                  (item.href !== "/admin/dashboard" &&
                    pathname.startsWith(`${item.href}/`));

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={closeMobile}
                    aria-current={isActive ? "page" : undefined}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-[#02167f] text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-50 hover:text-[#02167f]"
                    }`}
                  >
                    <Icon
                      size={18}
                      className={
                        isActive
                          ? "text-[#ffd014]"
                          : "text-slate-400 group-hover:text-[#02167f]"
                      }
                    />

                    <span className="flex-1">{item.name}</span>

                    {isActive && (
                      <ChevronRight size={15} className="text-[#ffd014]" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="shrink-0 space-y-2 border-t border-[#02167f]/10 p-4">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-[#02167f]"
        >
          <Globe size={19} />
          View Website
        </Link>

        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
        >
          <LogOut size={19} />
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [authUser, setAuthUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [userLoading, setUserLoading] = useState(true);

  // Notifications will be connected to real database records later.
  const notifications: {
    id: string;
    title: string;
    message: string;
    time: string;
    unread: boolean;
  }[] = [];

  const unreadCount = notifications.filter((n) => n.unread).length;

  // Fetch the authenticated user's profile.
  useEffect(() => {
    let mounted = true;

    const loadProfile = async (user: SupabaseUser) => {
      if (!user) return;

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("full_name, email, role, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (!mounted) return;

      if (profileError) {
        console.error("Error fetching admin profile:", profileError);
      }

      setProfile(profileData ?? null);
      setUserLoading(false);
    };

    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser();

      if (!mounted) return;

      if (error || !data.user) {
        setAuthUser(null);
        setProfile(null);
        setUserLoading(false);
        router.replace("/admin/login");
        return;
      }

      setAuthUser(data.user);
      await loadProfile(data.user);
    };

    void loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event: string, session: Session | null) => {
        if (event === "SIGNED_OUT") {
          setAuthUser(null);
          setProfile(null);
          router.replace("/admin/login");
        }

        if (event === "SIGNED_IN" && session?.user) {
          setAuthUser(session.user);
          void loadProfile(session.user);
        }
      },
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  // Display real account information.
  const displayName =
    profile?.full_name?.trim() ||
    authUser?.user_metadata?.full_name ||
    authUser?.email?.split("@")[0] ||
    "Admin";

  const displayEmail = profile?.email || authUser?.email || "";

  const roleLabels: Record<string, string> = {
    super_admin: "Super Administrator",
    club_admin: "Club Administrator",
    media_manager: "Media Manager",
    team_manager: "Team Manager",
    membership_officer: "Membership Officer",
  };

  const displayRole = profile?.role
    ? roleLabels[profile.role] || profile.role.replace(/_/g, " ")
    : "Staff Account";

  // Real Supabase sign-out.
  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Sign out failed:", error);
      return;
    }

    router.replace("/admin/login");
    router.refresh();
  };

  const activePage =
    adminNavigation
      .flatMap((section) => section.items)
      .find(
        (item) =>
          pathname === item.href ||
          (item.href !== "/admin/dashboard" &&
            pathname.startsWith(`${item.href}/`)),
      )?.name || "Dashboard";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-[#02167f]/10 bg-white md:block">
        <SidebarContent pathname={pathname} onSignOut={handleSignOut} />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/50 md:hidden"
              aria-label="Close navigation"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 z-50 w-[min(18rem,85vw)] overflow-hidden shadow-2xl md:hidden"
            >
              <SidebarContent
                pathname={pathname}
                closeMobile={() => setIsMobileSidebarOpen(false)}
                onSignOut={handleSignOut}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="min-h-screen min-w-0 md:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#02167f]/10 bg-white shadow-[0_1px_0_0_rgba(2,22,127,0.04)]">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            {/* Left: menu + page identity */}
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(true)}
                className="rounded-lg p-2 text-slate-600 transition hover:bg-[#02167f]/5 hover:text-[#02167f] md:hidden"
                aria-label="Open menu"
                aria-expanded={isMobileSidebarOpen}
              >
                <Menu size={22} />
              </button>

              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#b58b00]">
                  Administration
                </p>

                <div className="mt-0.5 flex items-baseline gap-2">
                  <p className="truncate text-base font-bold tracking-tight text-[#02167f] sm:text-lg">
                    {activePage}
                  </p>

                  <span className="hidden h-3 w-px bg-[#02167f]/20 sm:block" />

                  <p className="hidden truncate text-[11px] font-medium text-slate-400 sm:block">
                    Sankara Nationals FC
                  </p>
                </div>

                <span className="mt-1 block h-[2px] w-8 rounded-full bg-[#ffd014] sm:hidden" />
              </div>
            </div>

            {/* Right: notifications + profile */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              {/* Notifications */}
              <Dropdown
                trigger={
                  <button
                    type="button"
                    className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-transparent text-slate-500 transition hover:border-[#02167f]/10 hover:bg-[#02167f]/5 hover:text-[#02167f]"
                    aria-label="Notifications"
                  >
                    <Bell size={20} />

                    {unreadCount > 0 && (
                      <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ffd014] px-1 text-[9px] font-extrabold text-[#02167f] ring-2 ring-white">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </button>
                }
                content={
                  <>
                    <div className="border-b border-[#02167f]/10 p-3">
                      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#b58b00]">
                        Inbox
                      </p>
                      <h3 className="font-bold text-[#02167f]">
                        Notifications
                      </h3>
                    </div>

                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center">
                          <Bell
                            className="mx-auto mb-2 text-slate-300"
                            size={25}
                          />
                          <p className="text-sm font-semibold text-slate-600">
                            No notifications yet
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            New club updates will appear here.
                          </p>
                        </div>
                      ) : (
                        notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className="border-b border-[#02167f]/5 p-3"
                          >
                            <p className="text-sm font-semibold text-slate-800">
                              {notification.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {notification.message}
                            </p>
                            <p className="mt-1 text-[10px] text-slate-400">
                              {notification.time}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                }
                align="right"
              />

              <div className="mx-1 h-7 w-px bg-[#02167f]/10" />

              {/* User Profile */}
              <Dropdown
                trigger={
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-xl border border-transparent p-1.5 transition hover:border-[#02167f]/10 hover:bg-[#02167f]/5"
                    aria-label="Admin profile menu"
                  >
                    <Avatar name={displayName} size="md" />

                    <div className="hidden text-left lg:block">
                      <p className="text-xs font-bold text-[#02167f]">
                        {userLoading ? "Loading..." : displayName}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#b58b00]">
                        {userLoading ? "Please wait" : displayRole}
                      </p>
                    </div>
                  </button>
                }
                content={
                  <div className="w-64 overflow-hidden rounded-2xl">
                    {/* Identity header */}
                    <div className="border-b border-[#02167f]/10 bg-[#02167f]/5 px-4 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={displayName} size="md" />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#02167f]">
                            {userLoading ? "Loading..." : displayName}
                          </p>

                          <p className="truncate text-xs text-slate-500">
                            {displayEmail}
                          </p>
                        </div>
                      </div>

                      <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#ffd014] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#02167f]">
                        <ShieldCheck size={11} />
                        {displayRole}
                      </span>
                    </div>

                    {/* Items */}
                    <div className="p-1">
                      <DropdownItem
                        href="/admin/profile"
                        icon={<User size={16} />}
                      >
                        My Profile
                      </DropdownItem>

                      <DropdownItem
                        href="/admin/settings"
                        icon={<Settings size={16} />}
                      >
                        Settings
                      </DropdownItem>

                      <DropdownItem
                        href="/admin/settings?tab=security"
                        icon={<Lock size={16} />}
                      >
                        Security
                      </DropdownItem>

                      <DropdownSeparator />

                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        <LogOut size={16} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                }
                align="right"
              />
            </div>
          </div>

          {/* Gold accent rule */}
          <div className="h-[2px] w-full bg-gradient-to-r from-[#ffd014] via-[#ffd014]/40 to-transparent" />
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full min-w-0 max-w-[1800px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
