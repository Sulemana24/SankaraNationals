import { Suspense } from "react";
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
import { connection } from "next/server";

// Server components for each section
async function HeroSectionWrapper() {
  const heroSlides = [
    {
      category: "THE CLUB",
      label: "OUR IDENTITY",
      title: "MORE THAN",
      highlight: "A CLUB.",
      description:
        "United by passion. Driven by purpose. Discover the spirit, ambition and people behind Sankara Nationals FC.",
      image: "/images/secondteam.jpg",
      primaryText: "Explore the Club",
      primaryLink: "/about",
      secondaryText: "Meet the Team",
      secondaryLink: "/players",
    },
    {
      category: "FIRST TEAM",
      label: "OUR JOURNEY",
      title: "BUILT ON",
      highlight: "PASSION.",
      description:
        "Every match tells a story. Every player carries our colours. Together, we represent the pride and ambition of Sankara Nationals.",
      image: "/images/firstTeam.jpg",
      primaryText: "Meet Our Players",
      primaryLink: "/players",
      secondaryText: "Club History",
      secondaryLink: "/about",
    },
    {
      category: "MATCHDAY",
      label: "THE ACTION",
      title: "THIS IS",
      highlight: "OUR GAME.",
      description:
        "The excitement. The competition. The unforgettable moments. Experience the beautiful game with Sankara Nationals.",
      image: "/images/action1.jpg",
      primaryText: "View Fixtures",
      primaryLink: "/fixtures",
      secondaryText: "Latest Results",
      secondaryLink: "/results",
    },
    {
      category: "OUR AMBITION",
      label: "THE VISION",
      title: "DREAM",
      highlight: "BIG.",
      description:
        "We are building something special. A team driven by ambition, united by purpose and determined to make its mark.",
      image: "/images/stadium2.jpg",
      primaryText: "Discover Our Vision",
      primaryLink: "/about",
      secondaryText: "Explore the Club",
      secondaryLink: "/about",
    },
    {
      category: "THE SQUAD",
      label: "ONE FAMILY",
      title: "UNITED",
      highlight: "AS ONE.",
      description:
        "Different talents. One badge. One ambition. Meet the players who proudly represent Sankara Nationals FC.",
      image: "/images/action2.jpg",
      primaryText: "Meet the Squad",
      primaryLink: "/players",
      secondaryText: "Our Coaches",
      secondaryLink: "/staff",
    },
    {
      category: "FOOTBALL CULTURE",
      label: "OUR PASSION",
      title: "PLAY WITH",
      highlight: "PRIDE.",
      description:
        "Every challenge is an opportunity. Every moment is a chance to show what our colours stand for.",
      image: "/images/action3.jpg",
      primaryText: "Our Story",
      primaryLink: "/about",
      secondaryText: "View Gallery",
      secondaryLink: "/gallery",
    },
    {
      category: "THE JOURNEY",
      label: "BEHIND THE BADGE",
      title: "EVERY GAME",
      highlight: "MATTERS.",
      description:
        "From preparation to the final whistle, our journey is defined by commitment, discipline and teamwork.",
      image: "/images/action4.jpg",
      primaryText: "Latest News",
      primaryLink: "/news",
      secondaryText: "Upcoming Matches",
      secondaryLink: "/fixtures",
    },
    {
      category: "THE SUPPORTERS",
      label: "OUR COMMUNITY",
      title: "ONE CLUB.",
      highlight: "ONE DREAM.",
      description:
        "The badge brings us together. The passion keeps us moving. Be part of the Sankara Nationals family.",
      image: "/images/action5.jpg",
      primaryText: "Join Our Community",
      primaryLink: "/contact",
      secondaryText: "Discover the Club",
      secondaryLink: "/about",
    },
  ];

  return <HeroSection slides={heroSlides} />;
}

async function MatchdayStripWrapper() {
  await connection();

  const { getNextMatch } = await import("@/lib/data/matches-server");
  const nextMatch = await getNextMatch();

  const transformNextMatch = (match: any) => {
    if (!match) return null;
    return {
      id: match.id,
      homeTeam: {
        name: match.home_team.name,
        shortName: match.home_team.short_name,
        crestUrl: match.home_team.crest_url,
        primaryColor: match.home_team.primary_color,
      },
      awayTeam: {
        name: match.away_team.name,
        shortName: match.away_team.short_name,
        crestUrl: match.away_team.crest_url,
        primaryColor: match.away_team.primary_color,
      },
      competition: {
        name: match.competition.name,
        shortName: match.competition.short_name,
      },
      matchDate: match.match_date,
      kickoffTime: match.kickoff_time,
      venue: match.venue || "",
      status: match.status,
    };
  };

  return <MatchdayStrip nextMatch={transformNextMatch(nextMatch)} />;
}

async function LatestResultSectionWrapper() {
  await connection();
  const { getLastMatch } = await import("@/lib/data/matches-server");

  const lastMatch = await getLastMatch();

  const transformLastMatch = (match: any) => {
    if (!match) return null;
    return {
      id: match.id,
      homeTeam: {
        name: match.home_team.name,
        shortName: match.home_team.short_name,
        primaryColor: match.home_team.primary_color,
      },
      awayTeam: {
        name: match.away_team.name,
        shortName: match.away_team.short_name,
        primaryColor: match.away_team.primary_color,
      },
      competition: {
        name: match.competition.name,
        shortName: match.competition.short_name,
      },
      matchDate: match.match_date,
      kickoffTime: match.kickoff_time,
      homeScore: match.home_score,
      awayScore: match.away_score,
      status: match.status,
    };
  };

  return <LatestResultSection lastMatch={transformLastMatch(lastMatch)} />;
}

async function StandingsSectionWrapper() {
  await connection();
  const { getLeagueStandings } = await import("@/lib/data/competitions-server");
  const standings = await getLeagueStandings(
    "44444444-4444-4444-4444-444444444444",
    "11111111-1111-1111-1111-111111111111",
  );

  const transformStandings = (standings: any[]) => {
    return standings.map((s) => ({
      position: s.position,
      team: {
        name: s.team.name,
        shortName: s.team.short_name,
        primaryColor: s.team.primary_color,
      },
      played: s.played,
      won: s.won,
      drawn: s.drawn,
      lost: s.lost,
      gf: s.goals_for,
      ga: s.goals_against,
      gd: s.goal_difference,
      points: s.points,
      form: s.form || "",
    }));
  };

  return <StandingsSection standings={transformStandings(standings)} />;
}

async function NewsSectionWrapper() {
  await connection();
  const { getFeaturedNews, getLatestNews } =
    await import("@/lib/data/news-server");
  const [featuredNews, latestNews] = await Promise.all([
    getFeaturedNews(3),
    getLatestNews(10),
  ]);

  function transformNews(articles: any[]) {
    return articles.map((a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt,
      content: a.content,
      featuredImageUrl: a.featured_image_url,
      status: a.status,
      publishedAt: a.published_at || "",
      category: {
        name: a.category?.name || "",
        slug: a.category?.slug || "",
        color: a.category?.color || "",
      },
      isFeatured: a.is_featured,
    }));
  }

  return (
    <NewsSection
      featuredNews={transformNews(featuredNews)}
      latestNews={transformNews(latestNews)}
    />
  );
}

async function PlayersSectionWrapper() {
  await connection();
  const { getFeaturedPlayers } = await import("@/lib/data/players-server");
  const featuredPlayers = await getFeaturedPlayers(6);

  const transformPlayers = (players: any[]) => {
    return players.map((p) => ({
      id: p.id,
      squadNumber: p.squad_number || 0,
      firstName: p.first_name,
      lastName: p.last_name,
      position: p.position,
      nationality: p.nationality,
      photoUrl: p.photo_url,
      appearances: p.appearances,
      goals: p.goals,
      assists: p.assists,
    }));
  };

  return <PlayersSection players={transformPlayers(featuredPlayers)} />;
}

async function FixturesSectionWrapper() {
  await connection();
  const { getUpcomingMatches } = await import("@/lib/data/matches-server");
  const upcomingMatches = await getUpcomingMatches(5);

  const transformFixtures = (matches: any[]) => {
    return matches.map((m) => ({
      id: m.id,
      homeTeam: {
        name: m.home_team.name,
        shortName: m.home_team.short_name,
        primaryColor: m.home_team.primary_color,
      },
      awayTeam: {
        name: m.away_team.name,
        shortName: m.away_team.short_name,
        primaryColor: m.away_team.primary_color,
      },
      competition: {
        name: m.competition.name,
        shortName: m.competition.short_name,
      },
      matchDate: m.match_date,
      kickoffTime: m.kickoff_time,
      venue: m.venue || "",
      status: m.status,
    }));
  };

  return <FixturesSection fixtures={transformFixtures(upcomingMatches)} />;
}

async function IdentitySectionWrapper() {
  await connection();
  const { getClubSettings } = await import("@/lib/data/club-settings-server");
  const { getOurClub } = await import("@/lib/data/teams-server");
  const [clubSettings, ourClub] = await Promise.all([
    getClubSettings(),
    getOurClub(),
  ]);

  const transformClub = (club: any) => {
    if (!club) return null;
    return {
      name: club.name,
      short_name: club.short_name,
      crest_url: club.crest_url,
      founded_year: club.founded_year,
    };
  };

  const transformSettings = (settings: any) => {
    if (!settings) return null;
    return {
      club_tagline: settings.club_tagline,
      primary_color: settings.primary_color,
      secondary_color: settings.secondary_color,
      accent_color: settings.accent_color,
      hero_headline: settings.hero_headline,
      hero_subtext: settings.hero_subtext,
    };
  };

  return (
    <IdentitySection
      club={transformClub(ourClub)}
      settings={transformSettings(clubSettings)}
    />
  );
}

async function SponsorsSectionWrapper() {
  await connection();
  const { getSponsors } = await import("@/lib/data/sponsors-server");
  const sponsors = await getSponsors();

  const transformSponsors = (sponsors: any[]) => {
    return sponsors.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      logo_url: s.logo_url,
      category: s.category,
      tier: s.tier,
    }));
  };

  return <SponsorsSection sponsors={transformSponsors(sponsors)} />;
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <HeroSectionWrapper />
      <Suspense fallback={<div className="h-32" />}>
        <MatchdayStripWrapper />
      </Suspense>
      <Suspense fallback={<div className="h-64" />}>
        <LatestResultSectionWrapper />
      </Suspense>
      <Suspense fallback={<div className="h-96" />}>
        <StandingsSectionWrapper />
      </Suspense>
      <Suspense fallback={<div className="h-96" />}>
        <NewsSectionWrapper />
      </Suspense>
      <Suspense fallback={<div className="h-96" />}>
        <PlayersSectionWrapper />
      </Suspense>
      <Suspense fallback={<div className="h-64" />}>
        <FixturesSectionWrapper />
      </Suspense>
      <Suspense fallback={<div className="h-64" />}>
        <IdentitySectionWrapper />
      </Suspense>
      <Suspense fallback={<div className="h-48" />}>
        <SponsorsSectionWrapper />
      </Suspense>
      <NewsletterSection />
    </div>
  );
}
