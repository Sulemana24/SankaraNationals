"use client";

import { Suspense, useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  X,
  ChevronDown,
  Ticket,
  LogIn,
  ArrowUpRight,
  Users,
  Calendar,
  Trophy,
  Newspaper,
  Shield,
  User,
  LayoutDashboard,
  Store,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import Logo from "../../../public/images/logoWhite.png";

/* ============================================================
   NAVIGATION DATA
============================================================ */

type NavItem = {
  name: string;
  href: string;
};

type AdminNavItem = NavItem & {
  icon: LucideIcon;
};

const primaryNavigation: NavItem[] = [
  { name: "Home", href: "/" },
  { name: "Squad", href: "/players" },
  { name: "Fixtures", href: "/fixtures" },
  { name: "Results", href: "/results" },
  { name: "Table", href: "/league-table" },
  { name: "News", href: "/news" },
];

const secondaryNavigation: NavItem[] = [
  { name: "About the Club", href: "/about" },
  { name: "Media & Gallery", href: "/media" },
  { name: "Membership", href: "/membership" },
  { name: "Our Sponsors", href: "/sponsors" },
  { name: "Contact Us", href: "/contact" },
];

const mobileNavigation = [...primaryNavigation, ...secondaryNavigation];

const adminNavigation: AdminNavItem[] = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Players", href: "/admin/players", icon: Users },
  { name: "Matches", href: "/admin/matches", icon: Calendar },
  { name: "Competitions", href: "/admin/competitions", icon: Trophy },
  { name: "News", href: "/admin/news", icon: Newspaper },
  { name: "Membership", href: "/admin/membership", icon: User },
  { name: "Sponsors", href: "/admin/sponsors", icon: Shield },
  { name: "Media", href: "/admin/media", icon: Store },
  { name: "Settings", href: "/admin/settings", icon: Shield },
];

/* ============================================================
   SKELETON (shown while usePathname resolves during prerender)
============================================================ */

function NavbarSkeleton() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 w-full">
      <div className="h-9 bg-[#02167f]" />
      <div className="h-[76px] border-b border-gray-200 bg-white shadow-sm" />
      <div className="h-0.75 w-full bg-[#ffd014]" />
    </header>
  );
}

/* ============================================================
   NAVBAR INNER — uses usePathname()
============================================================ */

function NavbarInner() {
  const pathname = usePathname();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const moreRef = useRef<HTMLDivElement>(null);

  const isAdminRoute = pathname.startsWith("/admin");
  const isAdminLogin = pathname === "/admin/login";

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  /* ============================================================
    SCROLL EFFECT
  ============================================================ */

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  /* ============================================================
    CLOSE MENUS ON ROUTE CHANGE
  ============================================================ */

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleResize = () => {
      if (mediaQuery.matches) {
        setIsMobileMenuOpen(false);
      }
    };

    handleResize();

    mediaQuery.addEventListener("change", handleResize);

    return () => {
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, []);

  /* ============================================================
     MOBILE SCROLL LOCK
  ============================================================ */

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!isMoreOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setIsMoreOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMoreOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMoreOpen]);

  /* ============================================================
     NAVIGATION LINK
  ============================================================ */

  const renderNavLink = (item: NavItem) => {
    const active = isActive(item.href);

    return (
      <Link
        key={item.name}
        href={item.href}
        aria-current={active ? "page" : undefined}
        onClick={() => setIsMoreOpen(false)}
        className={cn(
          "relative flex h-full flex-shrink-0 items-center px-3",
          "text-[10px] xl:text-[11px] font-extrabold uppercase tracking-[0.07em]",
          "transition-colors duration-200",
          active ? "text-[#02167f]" : "text-[#252525] hover:text-[#02167f]",
        )}
      >
        {item.name}

        <span
          className={cn(
            "absolute bottom-0 left-3 right-3 h-[3px]",
            "bg-[#ffd014] transition-transform duration-300",
            active ? "scale-x-100" : "scale-x-0",
          )}
        />
      </Link>
    );
  };

  /* ============================================================
     ADMIN NAVIGATION LINK
  ============================================================ */

  const renderAdminLink = (item: AdminNavItem) => {
    const Icon = item.icon;
    const active = isActive(item.href);

    return (
      <Link
        key={item.name}
        href={item.href}
        className={cn(
          "flex flex-shrink-0 items-center gap-1.5 rounded-sm px-2.5 py-2",
          "text-[10px] font-bold uppercase tracking-wide",
          "transition-all duration-200",
          active
            ? "bg-[#02167f]/5 text-[#02167f]"
            : "text-gray-500 hover:bg-gray-50 hover:text-[#02167f]",
        )}
      >
        <Icon size={14} />
        {item.name}
      </Link>
    );
  };

  return (
    <>
      {/* ============================================================
          MAIN HEADER
      ============================================================ */}

      <header className="fixed inset-x-0 top-0 z-50 w-full ">
        {/* TOP UTILITY BAR */}

        <div
          className={cn(
            "overflow-hidden bg-[#02167f] text-white",
            "transition-all duration-300",
            isScrolled ? "max-h-0 opacity-0" : "max-h-10 opacity-100",
          )}
        >
          <div className="container-custom flex h-9 items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-[9px] font-bold uppercase tracking-[0.2em]">
                Official Club Website
              </span>

              <span className="hidden h-3 w-px bg-white/25 sm:block" />

              <span className="hidden text-[9px] uppercase tracking-[0.12em] text-white/65 sm:block">
                Sankara Nationals FC
              </span>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/contact"
                className="text-[9px] font-bold uppercase tracking-[0.12em] text-white/75 transition-colors hover:text-[#ffd014]"
              >
                Contact
              </Link>

              <Link
                href="/about"
                className="text-[9px] font-bold uppercase tracking-[0.12em] text-white/75 transition-colors hover:text-[#ffd014]"
              >
                About Us
              </Link>

              <Link
                href="/admin/login"
                className="hidden items-center gap-1 text-[9px] font-bold uppercase tracking-[0.12em] text-white/75 transition-colors hover:text-[#ffd014] sm:flex"
              >
                <LogIn size={11} />
                Admin
              </Link>
            </div>
          </div>
        </div>

        {/* MAIN NAVIGATION BAR */}

        <div
          className={cn(
            "border-b border-gray-200 bg-white transition-all duration-300",
            isScrolled ? "shadow-[0_4px_20px_rgba(0,0,0,0.10)]" : "shadow-sm",
          )}
        >
          <div
            className={cn(
              "container-custom flex items-center justify-between gap-4",
              "transition-all duration-300",
              isScrolled ? "h-[66px]" : "h-[76px]",
            )}
          >
            {/* CLUB BRANDING */}

            <Link
              href={isAdminRoute ? "/admin/dashboard" : "/"}
              className="flex flex-shrink-0 items-center gap-2.5"
              aria-label="Sankara Nationals FC Home"
            >
              <div
                className={cn(
                  "relative flex-shrink-0 overflow-hidden",
                  "transition-all duration-300",
                  isScrolled ? "h-10 w-10" : "h-12 w-12",
                )}
              >
                <Image
                  src={Logo}
                  alt="Sankara Nationals FC crest"
                  fill
                  priority
                  sizes="48px"
                  className="object-contain"
                />
              </div>

              <div className="flex flex-col justify-center leading-none">
                <span
                  className={cn(
                    "font-black uppercase tracking-[-0.04em] text-[#02167f]",
                    isScrolled ? "text-[15px]" : "text-[17px]",
                  )}
                >
                  Sankara
                </span>

                <span className="mt-1 text-[9px] font-extrabold uppercase tracking-[0.23em] text-gray-500">
                  Nationals FC
                </span>
              </div>
            </Link>

            {/* DESKTOP PUBLIC NAVIGATION */}

            {!isAdminRoute && (
              <nav
                className="hidden h-full min-w-0 flex-1 items-center justify-center gap-0 lg:flex xl:gap-8 text-[#02167f]"
                aria-label="Main navigation"
              >
                {primaryNavigation.map(renderNavLink)}

                {/* MORE DROPDOWN */}

                <div
                  className="relative flex h-full flex-shrink-0 items-center"
                  ref={moreRef}
                >
                  <button
                    type="button"
                    onClick={() => setIsMoreOpen((prev) => !prev)}
                    aria-expanded={isMoreOpen}
                    aria-haspopup="true"
                    className={cn(
                      "flex h-full items-center gap-1.5 px-3",
                      "text-[10px] xl:text-[11px] font-extrabold uppercase tracking-[0.07em]",
                      "transition-colors duration-200",
                      isMoreOpen
                        ? "text-[#02167f]"
                        : "text-[#252525] hover:text-[#02167f]",
                    )}
                  >
                    More
                    <ChevronDown
                      size={14}
                      className={cn(
                        "transition-transform duration-200",
                        isMoreOpen && "rotate-180",
                      )}
                    />
                  </button>

                  <AnimatePresence>
                    {isMoreOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.18 }}
                        className="absolute left-1/2 top-full z-50  mt-2 w-64 -translate-x-1/2 border-t-[3px] border-[#ffd014] bg-white py-3 shadow-[0_12px_35px_rgba(0,0,0,0.16)]"
                      >
                        <div className="px-3">
                          {secondaryNavigation.map((item) => {
                            const active = isActive(item.href);

                            return (
                              <Link
                                key={item.name}
                                href={item.href}
                                onClick={() => setIsMoreOpen(false)}
                                className={cn(
                                  "group flex items-center justify-between",
                                  "px-4 py-3.5",
                                  "text-[11px] font-bold uppercase tracking-[0.08em]",
                                  "transition-colors duration-200",
                                  active
                                    ? "bg-gray-50 text-[#02167f]"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-[#02167f]",
                                )}
                              >
                                {item.name}

                                <ArrowUpRight
                                  size={14}
                                  className="text-[#02167f] opacity-0 transition-opacity group-hover:opacity-100"
                                />
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </nav>
            )}

            {/* DESKTOP ADMIN NAVIGATION */}

            {isAdminRoute && !isAdminLogin && (
              <nav
                className="hidden min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto px-2 lg:flex"
                aria-label="Admin navigation"
              >
                {adminNavigation.map(renderAdminLink)}
              </nav>
            )}

            {/* RIGHT ACTIONS */}

            <div className="flex flex-shrink-0 items-center gap-2 sm:gap-3">
              {!isAdminRoute && (
                <div className="hidden items-center gap-2 lg:flex">
                  <Link
                    href="/membership"
                    className={cn(
                      "group inline-flex h-11 min-w-[160px] flex-shrink-0 items-center justify-center gap-2",
                      "rounded-sm bg-accent px-8",
                      "text-[10px] font-black uppercase tracking-[0.1em] text-primary",
                      "transition-colors duration-200",
                      "hover:bg-primary hover:text-white",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
                    )}
                  >
                    Join Club
                    <ArrowUpRight
                      size={13}
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </Link>
                </div>
              )}

              {/* MOBILE MENU BUTTON */}

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
                className={cn(
                  "flex h-11 w-11 flex-shrink-0 items-center justify-center",
                  "rounded-sm bg-[#02167f] text-white",
                  "transition-all duration-200",
                  "hover:bg-[#ffd014] hover:text-[#02167f]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd014] focus-visible:ring-offset-2",
                  "lg:hidden",
                )}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isMobileMenuOpen ? (
                    <motion.span
                      key="close"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                    >
                      <X size={22} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="menu"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                    >
                      <Menu size={22} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>
        </div>

        {/* YELLOW BRAND ACCENT */}

        <div className="h-0.75 w-full bg-[#ffd014]" />
      </header>

      {/* ============================================================
          MOBILE NAVIGATION
      ============================================================ */}

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className={cn(
              "fixed inset-x-0 bottom-0 z-40 overflow-y-auto",
              "bg-[#02167f] pt-6 lg:hidden",
              "overscroll-contain",
            )}
            style={{
              top: isScrolled ? "69px" : "115px",
            }}
            role="navigation"
            aria-label="Mobile navigation"
          >
            <div className="container-custom flex min-h-full flex-col">
              <div className="w-auto h-3"></div>

              {/* MOBILE LINKS */}

              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: 0.035,
                    },
                  },
                }}
                className="flex-1"
              >
                {(isAdminRoute ? adminNavigation : mobileNavigation).map(
                  (item) => {
                    const active = isActive(item.href);

                    const Icon =
                      "icon" in item ? (item as AdminNavItem).icon : null;

                    return (
                      <motion.div
                        key={item.href}
                        variants={{
                          hidden: { opacity: 0, x: -12 },
                          visible: { opacity: 1, x: 0 },
                        }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "group flex items-center justify-between",
                            "border-b border-white/10 py-4 sm:py-4.5",
                            "transition-colors duration-200",
                            active
                              ? "text-[#ffd014]"
                              : "text-white hover:text-[#ffd014]",
                          )}
                        >
                          <span className="flex items-center gap-3 text-base font-black uppercase tracking-tight sm:text-lg">
                            {Icon && <Icon size={19} />}
                            {item.name}
                          </span>

                          <ArrowUpRight
                            size={18}
                            className={cn(
                              "transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
                              active
                                ? "text-[#ffd014]"
                                : "text-white/40 group-hover:text-[#ffd014]",
                            )}
                          />
                        </Link>
                      </motion.div>
                    );
                  },
                )}
              </motion.div>

              {/* MOBILE ACTION BUTTONS */}

              {!isAdminRoute && (
                <div className="mt-8 space-y-3 pb-8">
                  <Link
                    href="/membership"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "group flex min-h-14 w-full items-center justify-center gap-2",
                      "rounded-sm bg-[#ffd014] px-5 py-4",
                      "text-xs font-black uppercase tracking-[0.12em] text-[#02167f]",
                      "transition-all duration-200 hover:bg-white/10 hover:text-[#ffd014]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#02167f]",
                    )}
                  >
                    <Ticket size={17} />
                    Join the Club
                    <ArrowUpRight
                      size={15}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </Link>

                  <Link
                    href="/admin/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex min-h-14 w-full items-center justify-center gap-2",
                      "rounded-sm border border-white/30 px-5 py-4",
                      "text-xs font-bold uppercase tracking-[0.12em] text-white",
                      "transition-all duration-200 hover:border-[#ffd014] hover:bg-white/10 hover:text-[#ffd014]",
                    )}
                  >
                    <LogIn size={16} />
                    Admin Sign In
                  </Link>
                </div>
              )}

              {/* ADMIN MOBILE ACTION */}

              {isAdminRoute && (
                <div className="mt-8 pb-8">
                  <Link
                    href="/"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-sm border border-white/30 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white/10"
                  >
                    <ArrowUpRight size={15} />
                    View Public Website
                  </Link>
                </div>
              )}
            </div>

            {/* MOBILE FOOTER */}

            <div className="border-t border-white/10 bg-[#01115f] px-5 py-5 text-center">
              <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-white/40">
                Sankara Nationals FC · Official Website
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ============================================================
   NAVBAR EXPORT — Suspense boundary around usePathname()
============================================================ */

export function Navbar() {
  return (
    <Suspense fallback={<NavbarSkeleton />}>
      <NavbarInner />
    </Suspense>
  );
}
