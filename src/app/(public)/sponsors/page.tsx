"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Shield,
  Trophy,
  Store,
  Globe,
  ChevronRight,
  Building2,
} from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { SectionHeading } from "@/components/public/SectionHeading";

const sponsors = [
  {
    id: 1,
    name: "Emirates",
    description: "Official airline partner",
    category: "main",
    tier: "platinum",
    logoUrl: null,
    website: "https://emirates.com",
    since: 2023,
  },
  {
    id: 2,
    name: "Adidas",
    description: "Official kit supplier",
    category: "technical",
    tier: "platinum",
    logoUrl: null,
    website: "https://adidas.com",
    since: 2022,
  },
  {
    id: 3,
    name: "Visit Rwanda",
    description: "Tourism partner",
    category: "official",
    tier: "gold",
    logoUrl: null,
    website: "https://visitrwanda.com",
    since: 2023,
  },
  {
    id: 4,
    name: "EA Sports",
    description: "Gaming partner",
    category: "official",
    tier: "gold",
    logoUrl: null,
    website: "https://ea.com",
    since: 2023,
  },
  {
    id: 5,
    name: "Mastercard",
    description: "Payment partner",
    category: "official",
    tier: "silver",
    logoUrl: null,
    website: "https://mastercard.com",
    since: 2024,
  },
  {
    id: 6,
    name: "Cadbury",
    description: "Confectionery partner",
    category: "official",
    tier: "silver",
    logoUrl: null,
    website: "https://cadbury.co.uk",
    since: 2024,
  },
  {
    id: 7,
    name: "BT Sport",
    description: "Broadcast partner",
    category: "media",
    tier: "gold",
    logoUrl: null,
    website: "https://btsport.com",
    since: 2023,
  },
  {
    id: 8,
    name: "Sky Sports",
    description: "Broadcast partner",
    category: "media",
    tier: "gold",
    logoUrl: null,
    website: "https://skysports.com",
    since: 2023,
  },
  {
    id: 9,
    name: "Hublot",
    description: "Official timekeeper",
    category: "official",
    tier: "gold",
    logoUrl: null,
    website: "https://hublot.com",
    since: 2023,
  },
  {
    id: 10,
    name: "Budweiser",
    description: "Official beer partner",
    category: "official",
    tier: "silver",
    logoUrl: null,
    website: "https://budweiser.com",
    since: 2024,
  },
  {
    id: 11,
    name: "Gatorade",
    description: "Official sports drink",
    category: "technical",
    tier: "silver",
    logoUrl: null,
    website: "https://gatorade.com",
    since: 2024,
  },
  {
    id: 12,
    name: "Singha",
    description: "Official beer partner (Asia)",
    category: "official",
    tier: "bronze",
    logoUrl: null,
    website: "https://singha.com",
    since: 2024,
  },
];

const categories = [
  { value: "all", label: "All Partners", icon: Globe },
  { value: "main", label: "Main Sponsors", icon: Trophy },
  { value: "official", label: "Official Partners", icon: Shield },
  { value: "technical", label: "Technical Partners", icon: Store },
  { value: "media", label: "Media Partners", icon: Globe },
];

const tierOrder = ["platinum", "gold", "silver", "bronze"] as const;
const tierLabels: Record<"platinum" | "gold" | "silver" | "bronze", string> = {
  platinum: "Platinum Partner",
  gold: "Gold Partner",
  silver: "Silver Partner",
  bronze: "Bronze Partner",
};
const tierColors: Record<"platinum" | "gold" | "silver" | "bronze", string> = {
  platinum: "from-gray-300 to-gray-600",
  gold: "from-[#ffd014] to-[#b58b00]",
  silver: "from-gray-200 to-gray-400",
  bronze: "from-amber-600 to-amber-800",
};
const tierTextColors: Record<
  "platinum" | "gold" | "silver" | "bronze",
  string
> = {
  platinum: "text-white",
  gold: "text-[#02167f]",
  silver: "text-gray-900",
  bronze: "text-white",
};

type Tier = "platinum" | "gold" | "silver" | "bronze";

export default function SponsorsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredSponsors =
    selectedCategory === "all"
      ? sponsors
      : sponsors.filter((s) => s.category === selectedCategory);

  const groupedByTier = tierOrder.reduce(
    (acc, tier) => {
      const tierSponsors = filteredSponsors.filter((s) => s.tier === tier);
      if (tierSponsors.length > 0) acc[tier] = tierSponsors;
      return acc;
    },
    {} as Record<string, typeof sponsors>,
  );

  return (
    <>
      <PageHero
        eyebrow="Our Partners"
        title="Proudly Supported By World-Class Brands"
        description="We are proud to be backed by partners who share our passion for excellence, community and the future of Sankara Nationals FC."
        breadcrumbs={[{ label: "Sponsors" }]}
      />

      {/* Category Filter */}
      <section className="bg-gray-50 py-10 md:py-12">
        <div className="container-custom">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`inline-flex items-center gap-2 rounded-md border px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-colors ${
                    active
                      ? "border-[#02167f] bg-[#02167f] text-white"
                      : "border-[#02167f]/10 bg-white text-[#02167f] hover:border-[#02167f]/30 hover:bg-gray-50"
                  }`}
                >
                  <cat.icon
                    className={`h-4 w-4 ${active ? "text-[#ffd014]" : "text-[#b58b00]"}`}
                  />
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sponsors by Tier */}
      <section className="bg-white py-16 md:py-24">
        <div className="container-custom">
          <SectionHeading
            eyebrow="Our Partners"
            title="Partner Network"
            description="Explore the brands powering Sankara Nationals FC, grouped by partnership tier."
          />

          <div className="mt-12 space-y-14">
            {tierOrder.map((tier) => {
              const tierSponsors = groupedByTier[tier];
              if (!tierSponsors || tierSponsors.length === 0) return null;

              return (
                <div key={tier}>
                  <div className="mb-8 flex items-center gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${tierColors[tier]}`}
                    >
                      <Shield className={`h-5 w-5 ${tierTextColors[tier]}`} />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-primary md:text-2xl">
                        {tierLabels[tier]}
                      </h2>
                      <p className="text-sm text-gray-600">
                        {tierSponsors.length} partner
                        {tierSponsors.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {tierSponsors.map((sponsor) => (
                      <article
                        key={sponsor.id}
                        className="overflow-hidden rounded-lg border border-[#02167f]/10"
                      >
                        <div className="relative aspect-square overflow-hidden bg-gray-50">
                          {sponsor.logoUrl ? (
                            <img
                              src={sponsor.logoUrl}
                              alt={sponsor.name}
                              className="h-full w-full object-contain p-8 grayscale transition-all hover:grayscale-0"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                              <span className="px-4 text-center text-xl font-bold text-gray-400">
                                {sponsor.name}
                              </span>
                            </div>
                          )}
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-white/95 to-transparent p-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-sm bg-[#02167f] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#ffd014]">
                                {tierLabels[tier]}
                              </span>
                              <span className="rounded-sm border border-[#b58b00]/30 bg-[#b58b00]/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#b58b00]">
                                {sponsor.category.charAt(0).toUpperCase() +
                                  sponsor.category.slice(1)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="border-t border-[#02167f]/10 bg-white p-4">
                          <h3 className="font-bold text-primary">
                            {sponsor.name}
                          </h3>
                          <p className="mt-1 text-sm text-gray-600">
                            {sponsor.description}
                          </p>
                          <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                            <span>Partner since {sponsor.since}</span>
                            <span>·</span>
                            <a
                              href={sponsor.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-[#b58b00] hover:text-[#02167f]"
                            >
                              Visit Website <ChevronRight className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Become a Partner CTA */}
      <section className="bg-[#02167f] py-16 md:py-24">
        <div className="container-custom">
          <div className="mx-auto max-w-3xl text-center">
            <SectionHeading
              eyebrow="Partner With Us"
              title="Become A Partner"
              description="Join our family of world-class partners. Contact our commercial team to discuss partnership opportunities with Sankara Nationals FC."
              light
            />
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/contact?subject=partnership"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#ffd014] px-6 py-4 text-xs font-black uppercase tracking-wider text-[#02167f] transition-colors hover:bg-[#e9bd00]"
              >
                Become a Partner <ChevronRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-white/30 px-6 py-4 text-xs font-black uppercase tracking-wider text-white transition-colors hover:bg-white/10"
              >
                Contact Commercial Team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
