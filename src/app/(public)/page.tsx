import {
  HeroSection,
  MatchdayStrip,
  LatestResultSection,
  StandingsSection,
  NewsSection,
  PlayersSection,
  FixturesSection,
  IdentitySection,
  SponsorsSection,
  NewsletterSection,
} from "@/components/home";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <HeroSection />
      <MatchdayStrip />
      <LatestResultSection />
      <StandingsSection />
      <NewsSection />
      <PlayersSection />
      <FixturesSection />
      <IdentitySection />
      <SponsorsSection />
      <NewsletterSection />
    </div>
  );
}
