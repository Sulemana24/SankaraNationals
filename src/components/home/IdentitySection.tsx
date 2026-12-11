import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Club {
  name: string;
  short_name: string;
  crest_url: string | null;
  founded_year: number | null;
}

interface ClubSettings {
  club_tagline: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  hero_headline: string | null;
  hero_subtext: string | null;
}

interface IdentitySectionProps {
  club: Club | null;
  settings: ClubSettings | null;
}

export function IdentitySection({ club, settings }: IdentitySectionProps) {
  return (
    <section className="py-16 md:py-20 bg-primary relative overflow-hidden">
      <div className="relative container-custom">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* CREST */}
          <div className="relative">
            <div className="relative aspect-square overflow-hidden rounded-lg  flex items-center justify-center">
              <div className="relative w-2/3 h-2/3">
                {club?.crest_url ? (
                  <Image
                    src={club.crest_url}
                    alt={`${club.name} crest`}
                    fill
                    sizes="(max-width: 1024px) 60vw, 30vw"
                    className="object-contain"
                    priority
                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-full">
                    <span className="text-8xl font-black text-white/20">
                      {club?.short_name || "SNK"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* CONTENT */}
          <div>
            <span className="text-xs font-mono tracking-widest text-accent uppercase">
              Club Identity
            </span>

            <h2 className="mt-2 text-3xl md:text-4xl font-black tracking-tight text-white uppercase leading-tight">
              {settings?.hero_headline || "More Than"}
              <br />{settings?.hero_subtext || "A Football Club"}
            </h2>

            <p className="mt-6 text-white/70 leading-relaxed">
              {settings?.club_tagline || "United by passion. Driven by excellence."}
            </p>

            <p className="mt-4 text-white/70 leading-relaxed">
              Founded in {club?.founded_year || 2015}, {club?.name || "Sankara Nationals"} represents the spirit of modern
              football — ambitious, community-focused, and committed to
              excellence on and off the pitch.
            </p>

            {/* BUTTONS */}
            <div className="mt-8 flex flex-wrap gap-3">
              {/* PRIMARY — White button, reads clearly on navy */}
              <Link
                href="/about"
                className="group inline-flex h-11 flex-shrink-0 items-center justify-center gap-2 rounded-md text-primary bg-white px-6 text-xs font-black uppercase tracking-[0.1em]  transition-colors duration-200 hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                Our History
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              {/* SECONDARY — White outline on navy */}
              <Link
                href="/about#values"
                className="inline-flex h-11 flex-shrink-0 items-center justify-center rounded-md border border-white/40 bg-transparent px-6 text-xs font-black uppercase tracking-[0.1em] text-white transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                Club Values
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}