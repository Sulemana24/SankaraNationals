import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";
import { FaFacebook, FaYoutube } from "react-icons/fa";

import Logo from "../../../public/images/logoBlue.png";
import { cacheLife } from "next/cache";
/* ============================================================
   FOOTER NAVIGATION DATA
============================================================ */

const footerLinks = {
  club: [
    { name: "About Us", href: "/about" },
    { name: "History", href: "/about#history" },
    { name: "Management", href: "/about#management" },
    { name: "Stadium", href: "/about#stadium" },

    { name: "Careers", href: "/about#careers" },
  ],

  team: [
    { name: "First Team", href: "/players" },
    { name: "Fixtures", href: "/fixtures" },
    { name: "Results", href: "/results" },
    { name: "League Table", href: "/league-table" },
  ],

  news: [{ name: "Latest News", href: "/news" }],

  supporters: [
    { name: "Membership", href: "/membership" },
    { name: "Tickets", href: "/membership#tickets" },
  ],

  legal: [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Use", href: "/terms" },
    { name: "Cookie Policy", href: "/cookies" },
  ],
};

/* ============================================================
   SOCIAL MEDIA
============================================================ */

const socialLinks = [
  {
    name: "Facebook",
    href: "https://web.facebook.com/profile.php?id=100068137086744",
    icon: FaFacebook,
  },

  {
    name: "YouTube",
    href: "https://www.youtube.com/@SankaraTV2015",
    icon: FaYoutube,
  },
];

/* ============================================================
  CONTACT INFORMATION
============================================================ */

const contactInfo = [
  {
    icon: Mail,
    text: "sankarafc2015@gmail.com",
    href: "mailto:sankarafc2015@gmail.com",
  },
  {
    icon: Phone,
    text: "+233 24 8260 099",
    href: "tel:+233248260099",
  },
  {
    icon: MapPin,
    text: "Yendi Youth Resource Center, Zang, Yendi, Northern Region, Ghana",
    href: "https://maps.google.com",
  },
];

/* ============================================================
   FOOTER COMPONENT
============================================================ */
async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export async function Footer() {
  const currentYear = await getCurrentYear();

  const linkSections = [
    { title: "The Club", links: footerLinks.club },
    { title: "Football", links: footerLinks.team },
    { title: "Latest", links: footerLinks.news },
    { title: "Supporters", links: footerLinks.supporters },
  ];

  return (
    <footer
      className="relative overflow-hidden bg-[#02167f] text-white"
      role="contentinfo"
    >
      <div className="h-1 w-full bg-[#ffd014]" />

      <div className="container-custom py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10 mt-4">
          <div className="space-y-7 lg:col-span-4">
            {/* BRAND */}

            <Link
              href="/"
              aria-label="Sankara Nationals FC Home"
              className="group inline-flex items-center gap-3"
            >
              <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden  p-1.5">
                <Image
                  src={Logo}
                  alt="Sankara Nationals FC crest"
                  fill
                  sizes="64px"
                  className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div className="leading-none">
                <span className="block text-xl font-black uppercase tracking-tight text-white sm:text-2xl">
                  Sankara
                </span>

                <span className="mt-2 block text-[10px] font-bold uppercase tracking-[0.25em] text-[#ffd014]">
                  Nationals FC
                </span>
              </div>
            </Link>

            {/* DESCRIPTION */}

            <p className="max-w-sm text-sm leading-7 text-white/65 ">
              United by passion, driven by excellence. Building a football
              community through commitment, teamwork and the love of the game.
            </p>

            {/* SOCIAL LINKS */}

            <div className="mt-2">
              <h3 className="mb-4 text-[10px] font-black uppercase tracking-[0.2em] text-white/45">
                Follow the Club
              </h3>

              <div className="flex flex-wrap gap-2">
                {socialLinks.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.name}
                      className="flex h-10 w-10 items-center justify-center border border-white/20 text-white/75 transition-all duration-200 hover:border-[#ffd014] hover:bg-[#ffd014] hover:text-[#02167f]"
                    >
                      <Icon size={17} />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* CONTACT */}

            <div className="space-y-4 pt-6 ">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/45">
                Contact the Club
              </h3>

              {contactInfo.map((contact) => {
                const Icon = contact.icon;

                return (
                  <a
                    key={contact.text}
                    href={contact.href}
                    target={
                      contact.href.startsWith("http") ? "_blank" : undefined
                    }
                    rel={
                      contact.href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="group flex items-start gap-3 text-sm text-white/65 transition-colors hover:text-[#ffd014]"
                  >
                    <Icon
                      size={16}
                      className="mt-0.5 flex-shrink-0 text-[#ffd014]"
                    />

                    <span className="leading-6">{contact.text}</span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* ======================================================
              FOOTER NAVIGATION COLUMNS
          ====================================================== */}

          <div className="grid grid-cols-2 gap-x-7 gap-y-10 sm:grid-cols-4 lg:col-span-8 lg:gap-x-8">
            {linkSections.map((section) => (
              <nav key={section.title} aria-label={`${section.title} links`}>
                <h3 className="mb-6 text-[11px] font-black uppercase tracking-[0.15em] text-[#ffd014]">
                  {section.title}
                </h3>

                <ul className="space-y-4">
                  {section.links.map((link) => (
                    <li key={link.name}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1 text-[13px] font-medium text-white/65 transition-colors duration-200 hover:text-white"
                      >
                        <span>{link.name}</span>

                        <ArrowUpRight
                          size={12}
                          className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div></div>
        </div>
      </div>

      {/* ========================================================
          BOTTOM FOOTER BAR
      ======================================================== */}

      <div className="border-t border-white/15 bg-[#01115f]">
        <div className="container-custom flex flex-col gap-5 py-6 lg:flex-row lg:items-center lg:justify-between ">
          {/* COPYRIGHT */}

          <div></div>

          <div className="">
            <p className="text-center text-[11px] font-medium text-white/50 lg:text-left">
              © {currentYear} Sankara Nationals Football Club. All rights
              reserved.
            </p>
            <p className="text-center text-[11px] font-medium text-white/50 lg:text-left">
              Designed and developed by{" "}
              <a
                href="https://www.linkedin.com/in/iddrisu-sulemana/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#ffd014] transition-colors hover:text-white"
              >
                Iddrisu Sulemana
              </a>
              .
            </p>
          </div>

          {/* LEGAL LINKS */}

          <nav
            aria-label="Legal links"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3"
          >
            {footerLinks.legal.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-[10px] font-bold uppercase tracking-wide text-white/45 transition-colors hover:text-[#ffd014]"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* BACK TO TOP */}

          <Link
            href="#top"
            className="group flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.15em] text-white/60 transition-colors hover:text-[#ffd014]"
          >
            Back to Top
            <ArrowUpRight
              size={14}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </footer>
  );
}
