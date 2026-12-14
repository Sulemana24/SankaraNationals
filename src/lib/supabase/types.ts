export type UserRole =
  | "super_admin"
  | "club_admin"
  | "media_manager"
  | "team_manager"
  | "membership_officer";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  status: "active" | "inactive" | "suspended";
  created_at: string;
  updated_at: string;
}

export interface Player {
  id: string;
  user_id: string | null;
  squad_number: number | null;
  first_name: string;
  last_name: string;
  position: "GK" | "DEF" | "MID" | "FWD";
  nationality: string;
  date_of_birth: string;
  height_cm: number | null;
  weight_kg: number | null;
  preferred_foot: "left" | "right" | "both";
  status: "active" | "injured" | "suspended" | "transferred" | "loaned";
  joined_date: string;
  left_date: string | null;
  photo_url: string | null;
  biography: string | null;
  appearances: number;
  goals: number;
  assists: number;
  created_at: string;
  updated_at: string;
}

export interface PlayerStatistics {
  id: string;
  player_id: string;
  season_id: string;
  competition_id: string;
  appearances: number;
  goals: number;
  assists: number;
  yellow_cards: number;
  red_cards: number;
  minutes_played: number;
  clean_sheets: number;
  created_at: string;
  updated_at: string;
}

export interface Competition {
  id: string;
  name: string;
  short_name: string;
  type: "league" | "cup" | "international" | "friendly";
  country: string;
  logo_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Season {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  name: string;
  short_name: string;
  crest_url: string | null;
  primary_color: string;
  secondary_color: string;
  venue: string | null;
  city: string | null;
  country: string;
  founded_year: number | null;
  is_our_club: boolean;
  created_at: string;
  updated_at: string;
}

export interface Match {
  id: string;
  competition_id: string;
  season_id: string;
  home_team_id: string;
  away_team_id: string;
  match_date: string;
  kickoff_time: string;
  venue: string | null;
  status: "upcoming" | "live" | "completed" | "postponed" | "cancelled";
  home_score: number | null;
  away_score: number | null;
  referee: string | null;
  attendance: number | null;
  match_report: string | null;
  highlights_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface MatchEvent {
  id: string;
  match_id: string;
  player_id: string;
  team_id: string;
  type:
    | "goal"
    | "assist"
    | "yellow_card"
    | "red_card"
    | "substitution_in"
    | "substitution_out"
    | "own_goal"
    | "penalty"
    | "penalty_missed";
  minute: number;
  extra_time: boolean;
  description: string | null;
  created_at: string;
}

export interface LeagueStanding {
  id: string;
  competition_id: string;
  season_id: string;
  team_id: string;
  position: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
  form: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewsCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface NewsArticle {
  id: string;
  category_id: string;
  author_id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featured_image_url: string | null;
  status: "draft" | "published" | "scheduled";
  published_at: string | null;
  scheduled_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
  view_count: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface MembershipCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  currency: string;
  billing_cycle: "monthly" | "yearly" | "one_time";
  benefits: string[];
  max_members: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Membership {
  id: string;
  user_id: string;
  category_id: string;
  status: "pending" | "active" | "expired" | "cancelled" | "rejected";
  application_date: string;
  approved_date: string | null;
  approved_by: string | null;
  rejection_reason: string | null;
  expiry_date: string | null;
  payment_reference: string | null;
  created_at: string;
  updated_at: string;
}

export interface Sponsor {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  website_url: string | null;
  category:
    | "Title Sponsor"
    | "Main Sponsor"
    | "Official Partner"
    | "Technical Partner"
    | "Media Partner"
    | "Community Partner";
  tier: "platinum" | "gold" | "silver" | "bronze";
  status: "Active" | "Pending" | "Expired" | "Inactive";
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  sponsorship_amount: number | null;
  currency: "GHS" | "USD";
  benefits: string[] | null;
  contract_start: string;
  contract_end: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface MediaGallery {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  event_type: "match" | "training" | "event" | "community" | "other";
  event_date: string | null;
  match_id: string | null;
  season_id: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface MediaItem {
  id: string;
  gallery_id: string;
  type: "image" | "video";
  url: string;
  thumbnail_url: string | null;
  title: string | null;
  description: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ClubSettings {
  id: string;
  club_name: string;
  club_short_name: string;
  club_tagline: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  postal_code: string;
  latitude: number | null;
  longitude: number | null;
  facebook_url: string | null;
  twitter_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  tiktok_url: string | null;
  linkedin_url: string | null;
  hero_headline: string | null;
  hero_subtext: string | null;
  hero_cta_text: string | null;
  hero_cta_link: string | null;
  footer_text: string | null;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: "info" | "success" | "warning" | "error";
  title: string;
  message: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}
