-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Custom types
CREATE TYPE user_role AS ENUM ('super_admin', 'club_admin', 'media_manager', 'team_manager', 'membership_officer');
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended');
CREATE TYPE player_position AS ENUM ('GK', 'DEF', 'MID', 'FWD');
CREATE TYPE player_status AS ENUM ('active', 'injured', 'suspended', 'transferred', 'loaned');
CREATE TYPE competition_type AS ENUM ('league', 'cup', 'international', 'friendly');
CREATE TYPE match_status AS ENUM ('upcoming', 'live', 'completed', 'postponed', 'cancelled');
CREATE TYPE match_event_type AS ENUM ('goal', 'assist', 'yellow_card', 'red_card', 'substitution_in', 'substitution_out', 'own_goal', 'penalty', 'penalty_missed');
CREATE TYPE news_status AS ENUM ('draft', 'published', 'scheduled');
CREATE TYPE membership_status AS ENUM ('pending', 'active', 'expired', 'cancelled', 'rejected');
CREATE TYPE billing_cycle AS ENUM ('monthly', 'yearly', 'one_time');
CREATE TYPE sponsor_category AS ENUM ('main', 'official', 'media', 'technical', 'community');
CREATE TYPE sponsor_tier AS ENUM ('platinum', 'gold', 'silver', 'bronze');
CREATE TYPE media_type AS ENUM ('image', 'video');
CREATE TYPE event_type AS ENUM ('match', 'training', 'event', 'community', 'other');
CREATE TYPE notification_type AS ENUM ('info', 'success', 'warning', 'error');

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'membership_officer',
  status user_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Teams table
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  crest_url TEXT,
  primary_color TEXT NOT NULL DEFAULT '#1a1a2e',
  secondary_color TEXT NOT NULL DEFAULT '#e94560',
  venue TEXT,
  city TEXT,
  country TEXT,
  founded_year INTEGER,
  is_our_club BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON teams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Seasons table
CREATE TABLE seasons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_seasons_updated_at BEFORE UPDATE ON seasons
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Competitions table
CREATE TABLE competitions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  type competition_type NOT NULL DEFAULT 'league',
  country TEXT NOT NULL,
  logo_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_competitions_updated_at BEFORE UPDATE ON competitions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Players table
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  squad_number INTEGER UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  position player_position NOT NULL,
  nationality TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  height_cm INTEGER,
  weight_kg INTEGER,
  preferred_foot TEXT NOT NULL DEFAULT 'right' CHECK (preferred_foot IN ('left', 'right', 'both')),
  status player_status NOT NULL DEFAULT 'active',
  joined_date DATE NOT NULL DEFAULT CURRENT_DATE,
  left_date DATE,
  photo_url TEXT,
  biography TEXT,
  appearances INTEGER NOT NULL DEFAULT 0,
  goals INTEGER NOT NULL DEFAULT 0,
  assists INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_players_updated_at BEFORE UPDATE ON players
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_players_position ON players(position);
CREATE INDEX idx_players_status ON players(status);
CREATE INDEX idx_players_squad_number ON players(squad_number);

-- Player Statistics table
CREATE TABLE player_statistics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
  appearances INTEGER NOT NULL DEFAULT 0,
  goals INTEGER NOT NULL DEFAULT 0,
  assists INTEGER NOT NULL DEFAULT 0,
  yellow_cards INTEGER NOT NULL DEFAULT 0,
  red_cards INTEGER NOT NULL DEFAULT 0,
  minutes_played INTEGER NOT NULL DEFAULT 0,
  clean_sheets INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(player_id, season_id, competition_id)
);

CREATE TRIGGER update_player_statistics_updated_at BEFORE UPDATE ON player_statistics
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Matches table
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  home_team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  away_team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  match_date DATE NOT NULL,
  kickoff_time TIME NOT NULL,
  venue TEXT,
  status match_status NOT NULL DEFAULT 'upcoming',
  home_score INTEGER,
  away_score INTEGER,
  referee TEXT,
  attendance INTEGER,
  match_report TEXT,
  highlights_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_matches_date ON matches(match_date);
CREATE INDEX idx_matches_status ON matches(status);
CREATE INDEX idx_matches_competition ON matches(competition_id);
CREATE INDEX idx_matches_season ON matches(season_id);
CREATE INDEX idx_matches_teams ON matches(home_team_id, away_team_id);

-- Match Events table
CREATE TABLE match_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  type match_event_type NOT NULL,
  minute INTEGER NOT NULL CHECK (minute >= 0 AND minute <= 120),
  extra_time BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_match_events_match ON match_events(match_id);
CREATE INDEX idx_match_events_player ON match_events(player_id);
CREATE INDEX idx_match_events_type ON match_events(type);

-- League Standings table
CREATE TABLE league_standings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  played INTEGER NOT NULL DEFAULT 0,
  won INTEGER NOT NULL DEFAULT 0,
  drawn INTEGER NOT NULL DEFAULT 0,
  lost INTEGER NOT NULL DEFAULT 0,
  goals_for INTEGER NOT NULL DEFAULT 0,
  goals_against INTEGER NOT NULL DEFAULT 0,
  goal_difference INTEGER NOT NULL DEFAULT 0,
  points INTEGER NOT NULL DEFAULT 0,
  form TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(competition_id, season_id, team_id)
);

CREATE TRIGGER update_league_standings_updated_at BEFORE UPDATE ON league_standings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_league_standings_comp_season ON league_standings(competition_id, season_id);
CREATE INDEX idx_league_standings_position ON league_standings(position);

-- News Categories table
CREATE TABLE news_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  color TEXT NOT NULL DEFAULT '#1a1a2e',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_news_categories_updated_at BEFORE UPDATE ON news_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- News Articles table
CREATE TABLE news_articles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID NOT NULL REFERENCES news_categories(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT,
  content TEXT NOT NULL,
  featured_image_url TEXT,
  status news_status NOT NULL DEFAULT 'draft',
  published_at TIMESTAMPTZ,
  scheduled_at TIMESTAMPTZ,
  meta_title TEXT,
  meta_description TEXT,
  view_count INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_news_articles_updated_at BEFORE UPDATE ON news_articles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_news_articles_category ON news_articles(category_id);
CREATE INDEX idx_news_articles_status ON news_articles(status);
CREATE INDEX idx_news_articles_published ON news_articles(published_at);
CREATE INDEX idx_news_articles_slug ON news_articles(slug);
CREATE INDEX idx_news_articles_featured ON news_articles(is_featured);

-- Membership Categories table
CREATE TABLE membership_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'GBP',
  billing_cycle billing_cycle NOT NULL DEFAULT 'yearly',
  benefits TEXT[] NOT NULL DEFAULT '{}',
  max_members INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_membership_categories_updated_at BEFORE UPDATE ON membership_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Memberships table
CREATE TABLE memberships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES membership_categories(id) ON DELETE CASCADE,
  status membership_status NOT NULL DEFAULT 'pending',
  application_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_date TIMESTAMPTZ,
  approved_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  rejection_reason TEXT,
  expiry_date TIMESTAMPTZ,
  payment_reference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_memberships_updated_at BEFORE UPDATE ON memberships
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_memberships_user ON memberships(user_id);
CREATE INDEX idx_memberships_status ON memberships(status);
CREATE INDEX idx_memberships_category ON memberships(category_id);

-- Sponsors table
CREATE TABLE sponsors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  logo_url TEXT,
  website_url TEXT,
  category sponsor_category NOT NULL DEFAULT 'official',
  tier sponsor_tier NOT NULL DEFAULT 'bronze',
  contract_start DATE NOT NULL,
  contract_end DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_sponsors_updated_at BEFORE UPDATE ON sponsors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_sponsors_category ON sponsors(category);
CREATE INDEX idx_sponsors_tier ON sponsors(tier);
CREATE INDEX idx_sponsors_active ON sponsors(is_active);

-- Media Galleries table
CREATE TABLE media_galleries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  cover_image_url TEXT,
  event_type event_type NOT NULL DEFAULT 'other',
  event_date DATE,
  match_id UUID REFERENCES matches(id) ON DELETE SET NULL,
  season_id UUID REFERENCES seasons(id) ON DELETE SET NULL,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_media_galleries_updated_at BEFORE UPDATE ON media_galleries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_media_galleries_type ON media_galleries(event_type);
CREATE INDEX idx_media_galleries_match ON media_galleries(match_id);
CREATE INDEX idx_media_galleries_season ON media_galleries(season_id);

-- Media Items table
CREATE TABLE media_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  gallery_id UUID NOT NULL REFERENCES media_galleries(id) ON DELETE CASCADE,
  type media_type NOT NULL DEFAULT 'image',
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  title TEXT,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_media_items_updated_at BEFORE UPDATE ON media_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_media_items_gallery ON media_items(gallery_id);

-- Club Settings table (single row)
CREATE TABLE club_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  club_name TEXT NOT NULL DEFAULT 'Sankara Nationals',
  club_short_name TEXT NOT NULL DEFAULT 'SNK',
  club_tagline TEXT,
  logo_url TEXT,
  favicon_url TEXT,
  primary_color TEXT NOT NULL DEFAULT '#1a1a2e',
  secondary_color TEXT NOT NULL DEFAULT '#e94560',
  accent_color TEXT NOT NULL DEFAULT '#f0a500',
  email TEXT NOT NULL DEFAULT 'info@sankaranationals.com',
  phone TEXT,
  address TEXT,
  city TEXT,
  country TEXT,
  postal_code TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  facebook_url TEXT,
  twitter_url TEXT,
  instagram_url TEXT,
  youtube_url TEXT,
  tiktok_url TEXT,
  linkedin_url TEXT,
  hero_headline TEXT,
  hero_subtext TEXT,
  hero_cta_text TEXT,
  hero_cta_link TEXT,
  footer_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER update_club_settings_updated_at BEFORE UPDATE ON club_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type notification_type NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);

-- Activity Logs table
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_created ON activity_logs(created_at);

-- Row Level Security Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE league_standings ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE membership_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE club_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin')
    )
  );

CREATE POLICY "Admins can manage all profiles" ON profiles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin')
    )
  );

-- Teams policies
CREATE POLICY "Public can view teams" ON teams
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage teams" ON teams
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'team_manager')
    )
  );

-- Seasons policies
CREATE POLICY "Public can view seasons" ON seasons
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage seasons" ON seasons
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'team_manager')
    )
  );

-- Competitions policies
CREATE POLICY "Public can view competitions" ON competitions
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage competitions" ON competitions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'team_manager')
    )
  );

-- Players policies
CREATE POLICY "Public can view active players" ON players
  FOR SELECT USING (status = 'active');

CREATE POLICY "Admins can view all players" ON players
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'team_manager')
    )
  );

CREATE POLICY "Team managers can manage players" ON players
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'team_manager')
    )
  );

-- Player Statistics policies
CREATE POLICY "Public can view player statistics" ON player_statistics
  FOR SELECT USING (true);

CREATE POLICY "Team managers can manage player statistics" ON player_statistics
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'team_manager')
    )
  );

-- Matches policies
CREATE POLICY "Public can view matches" ON matches
  FOR SELECT USING (true);

CREATE POLICY "Team managers can manage matches" ON matches
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'team_manager')
    )
  );

-- Match Events policies
CREATE POLICY "Public can view match events" ON match_events
  FOR SELECT USING (true);

CREATE POLICY "Team managers can manage match events" ON match_events
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'team_manager')
    )
  );

-- League Standings policies
CREATE POLICY "Public can view league standings" ON league_standings
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage league standings" ON league_standings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'team_manager')
    )
  );

-- News Categories policies
CREATE POLICY "Public can view active news categories" ON news_categories
  FOR SELECT USING (is_active = true);

CREATE POLICY "Media managers can manage news categories" ON news_categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'media_manager')
    )
  );

-- News Articles policies
CREATE POLICY "Public can view published news" ON news_articles
  FOR SELECT USING (status = 'published' AND published_at <= NOW());

CREATE POLICY "Media managers can view all news" ON news_articles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'media_manager')
    )
  );

CREATE POLICY "Media managers can manage news" ON news_articles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'media_manager')
    )
  );

-- Membership Categories policies
CREATE POLICY "Public can view active membership categories" ON membership_categories
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage membership categories" ON membership_categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'membership_officer')
    )
  );

-- Memberships policies
CREATE POLICY "Users can view their own memberships" ON memberships
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own membership" ON memberships
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Membership officers can view all memberships" ON memberships
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'membership_officer')
    )
  );

CREATE POLICY "Membership officers can manage memberships" ON memberships
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'membership_officer')
    )
  );

-- Sponsors policies
CREATE POLICY "Public can view active sponsors" ON sponsors
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage sponsors" ON sponsors
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin')
    )
  );

-- Media Galleries policies
CREATE POLICY "Public can view public galleries" ON media_galleries
  FOR SELECT USING (is_public = true);

CREATE POLICY "Media managers can view all galleries" ON media_galleries
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'media_manager')
    )
  );

CREATE POLICY "Media managers can manage galleries" ON media_galleries
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'media_manager')
    )
  );

-- Media Items policies
CREATE POLICY "Public can view items in public galleries" ON media_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM media_galleries g WHERE g.id = gallery_id AND g.is_public = true
    )
  );

CREATE POLICY "Media managers can view all items" ON media_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'media_manager')
    )
  );

CREATE POLICY "Media managers can manage items" ON media_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin', 'media_manager')
    )
  );

-- Club Settings policies
CREATE POLICY "Public can view club settings" ON club_settings
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage club settings" ON club_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin')
    )
  );

-- Notifications policies
CREATE POLICY "Users can view their own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all notifications" ON notifications
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin')
    )
  );

-- Activity Logs policies
CREATE POLICY "Admins can view activity logs" ON activity_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'club_admin')
    )
  );

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    'membership_officer',
    'active'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to calculate league standings from match results
CREATE OR REPLACE FUNCTION calculate_league_standings(p_competition_id UUID, p_season_id UUID)
RETURNS VOID AS $$
DECLARE
  team_record RECORD;
  home_stats RECORD;
  away_stats RECORD;
  team_stats RECORD;
BEGIN
  -- Clear existing standings for this competition/season
  DELETE FROM league_standings WHERE competition_id = p_competition_id AND season_id = p_season_id;

  -- Calculate standings for each team
  FOR team_record IN
    SELECT t.id FROM teams t
    JOIN matches m ON (m.home_team_id = t.id OR m.away_team_id = t.id)
    WHERE m.competition_id = p_competition_id AND m.season_id = p_season_id AND m.status = 'completed'
    GROUP BY t.id
  LOOP
    -- Home matches
    SELECT
      COUNT(*) as played,
      SUM(CASE WHEN home_score > away_score THEN 1 ELSE 0 END) as won,
      SUM(CASE WHEN home_score = away_score THEN 1 ELSE 0 END) as drawn,
      SUM(CASE WHEN home_score < away_score THEN 1 ELSE 0 END) as lost,
      SUM(home_score) as goals_for,
      SUM(away_score) as goals_against
    INTO home_stats
    FROM matches
    WHERE competition_id = p_competition_id AND season_id = p_season_id
      AND status = 'completed' AND home_team_id = team_record.id;

    -- Away matches
    SELECT
      COUNT(*) as played,
      SUM(CASE WHEN away_score > home_score THEN 1 ELSE 0 END) as won,
      SUM(CASE WHEN away_score = home_score THEN 1 ELSE 0 END) as drawn,
      SUM(CASE WHEN away_score < home_score THEN 1 ELSE 0 END) as lost,
      SUM(away_score) as goals_for,
      SUM(home_score) as goals_against
    INTO away_stats
    FROM matches
    WHERE competition_id = p_competition_id AND season_id = p_season_id
      AND status = 'completed' AND away_team_id = team_record.id;

    -- Combined stats
    team_stats.played := COALESCE(home_stats.played, 0) + COALESCE(away_stats.played, 0);
    team_stats.won := COALESCE(home_stats.won, 0) + COALESCE(away_stats.won, 0);
    team_stats.drawn := COALESCE(home_stats.drawn, 0) + COALESCE(away_stats.drawn, 0);
    team_stats.lost := COALESCE(home_stats.lost, 0) + COALESCE(away_stats.lost, 0);
    team_stats.goals_for := COALESCE(home_stats.goals_for, 0) + COALESCE(away_stats.goals_for, 0);
    team_stats.goals_against := COALESCE(home_stats.goals_against, 0) + COALESCE(away_stats.goals_against, 0);
    team_stats.goal_difference := team_stats.goals_for - team_stats.goals_against;
    team_stats.points := (team_stats.won * 3) + team_stats.drawn;

    -- Insert standing
    INSERT INTO league_standings (competition_id, season_id, team_id, position, played, won, drawn, lost, goals_for, goals_against, goal_difference, points)
    VALUES (p_competition_id, p_season_id, team_record.id, 0, team_stats.played, team_stats.won, team_stats.drawn, team_stats.lost, team_stats.goals_for, team_stats.goals_against, team_stats.goal_difference, team_stats.points);
  END LOOP;

  -- Update positions based on points, GD, GF
  WITH ranked AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY points DESC, goal_difference DESC, goals_for DESC) as pos
    FROM league_standings
    WHERE competition_id = p_competition_id AND season_id = p_season_id
  )
  UPDATE league_standings ls
  SET position = r.pos
  FROM ranked r
  WHERE ls.id = r.id;
END;
$$ LANGUAGE plpgsql;

-- Trigger to recalculate standings when match is completed
CREATE OR REPLACE FUNCTION update_standings_on_match_complete()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND (OLD.status IS DISTINCT FROM NEW.status OR OLD.home_score IS DISTINCT FROM NEW.home_score OR OLD.away_score IS DISTINCT FROM NEW.away_score) THEN
    PERFORM calculate_league_standings(NEW.competition_id, NEW.season_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_standings
  AFTER UPDATE ON matches
  FOR EACH ROW EXECUTE FUNCTION update_standings_on_match_complete();