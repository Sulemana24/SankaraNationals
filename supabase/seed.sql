-- Seed data for Sankara Nationals Football Club

-- Club Settings
INSERT INTO club_settings (
  club_name, club_short_name, club_tagline,
  primary_color, secondary_color, accent_color,
  email, phone, address, city, country, postal_code,
  facebook_url, twitter_url, instagram_url, youtube_url, tiktok_url, linkedin_url,
  hero_headline, hero_subtext, hero_cta_text, hero_cta_link,
  footer_text
) VALUES (
  'Sankara Nationals', 'SNK', 'United by Passion, Driven by Excellence',
  '#1a1a2e', '#e94560', '#f0a500',
  'info@sankaranationals.com', '+44 20 7946 0000',
  'Sankara Stadium, Champions Way', 'London', 'England', 'SW1A 1AA',
  'https://facebook.com/sankaranationals', 'https://twitter.com/sankaranationals',
  'https://instagram.com/sankaranationals', 'https://youtube.com/sankaranationals',
  'https://tiktok.com/@sankaranationals', 'https://linkedin.com/company/sankaranationals',
  'Welcome to Sankara Nationals', 'Where legends are made and dreams take flight',
  'Join the Club', '/membership',
  '© 2025 Sankara Nationals Football Club. All rights reserved.'
) ON CONFLICT DO NOTHING;

-- Our Club Team
INSERT INTO teams (id, name, short_name, primary_color, secondary_color, venue, city, country, founded_year, is_our_club)
VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'Sankara Nationals', 'SNK', '#1a1a2e', '#e94560',
  'Sankara Stadium', 'London', 'England', 2020, true
) ON CONFLICT DO NOTHING;

-- Opponent Teams
INSERT INTO teams (id, name, short_name, primary_color, secondary_color, venue, city, country, founded_year, is_our_club) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'London City FC', 'LCY', '#00529F', '#FFFFFF', 'City Ground', 'London', 'England', 1892, false),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Thames United', 'THM', '#00A650', '#FFFFFF', 'Riverside Stadium', 'London', 'England', 1905, false),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Royal Kensington', 'RKN', '#8B0000', '#FFD700', 'Kensington Park', 'London', 'England', 1886, false),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'Westminster Wanderers', 'WES', '#002B5C', '#FFFFFF', 'Westminster Arena', 'London', 'England', 1882, false)
ON CONFLICT DO NOTHING;

-- Seasons
INSERT INTO seasons (id, name, start_date, end_date, is_current) VALUES
  ('11111111-1111-1111-1111-111111111111', '2024/25', '2024-08-01', '2025-05-31', true),
  ('22222222-2222-2222-2222-222222222222', '2023/24', '2023-08-01', '2024-05-31', false),
  ('33333333-3333-3333-3333-333333333333', '2025/26', '2025-08-01', '2026-05-31', false)
ON CONFLICT DO NOTHING;

-- Competitions
INSERT INTO competitions (id, name, short_name, type, country, is_active) VALUES
  ('44444444-4444-4444-4444-444444444444', 'Premier League', 'PL', 'league', 'England', true),
  ('55555555-5555-5555-5555-555555555555', 'FA Cup', 'FAC', 'cup', 'England', true),
  ('66666666-6666-6666-6666-666666666666', 'EFL Cup', 'EFL', 'cup', 'England', true),
  ('77777777-7777-7777-7777-777777777777', 'Champions League', 'UCL', 'international', 'Europe', true)
ON CONFLICT DO NOTHING;

-- News Categories
INSERT INTO news_categories (id, name, slug, description, color) VALUES
  ('88888888-8888-8888-8888-888888888888', 'Club News', 'club-news', 'Official club announcements and updates', '#1a1a2e'),
  ('99999999-9999-9999-9999-999999999999', 'Match Previews', 'match-previews', 'Pre-match analysis and team news', '#e94560'),
  ('aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', 'Match Reports', 'match-reports', 'Post-match reports and analysis', '#f0a500'),
  ('bbbbbbbb-cccc-dddd-eeee-ffffffffffff', 'Transfers', 'transfers', 'Transfer news and rumours', '#00A650'),
  ('cccccccc-dddd-eeee-ffff-000000000000', 'Academy', 'academy', 'Youth academy and development news', '#8B0000')
ON CONFLICT DO NOTHING;

-- Membership Categories
INSERT INTO membership_categories (id, name, slug, description, price, currency, billing_cycle, benefits, max_members, is_active) VALUES
  ('dddddddd-eeee-ffff-0000-111111111111', 'Junior Member', 'junior', 'For supporters aged 16 and under', 25.00, 'GBP', 'yearly', ARRAY['Match ticket priority', 'Club newsletter', 'Birthday card from the club', 'Academy training session invite'], 500, true),
  ('eeeeeeee-ffff-0000-1111-222222222222', 'Adult Member', 'adult', 'Standard adult membership', 75.00, 'GBP', 'yearly', ARRAY['Match ticket priority', 'Club newsletter', '10% merch discount', 'Members-only events', 'Voting rights at AGM'], 2000, true),
  ('ffffffff-0000-1111-2222-333333333333', 'Family Membership', 'family', 'For families (2 adults + up to 3 children)', 180.00, 'GBP', 'yearly', ARRAY['All adult benefits', 'Junior benefits for children', 'Family match day experience', 'Priority parking', 'Family hospitality lounge access'], 300, true),
  ('00000000-1111-2222-3333-444444444444', 'Executive Member', 'executive', 'Premium membership with exclusive benefits', 500.00, 'GBP', 'yearly', ARRAY['All family benefits', 'Executive lounge access', 'Player meet & greet', 'Signed merchandise', 'Director\'s box ticket (1 match)', 'Annual dinner invitation'], 100, true)
ON CONFLICT DO NOTHING;

-- Demo Players
INSERT INTO players (id, squad_number, first_name, last_name, position, nationality, date_of_birth, height_cm, weight_kg, preferred_foot, status, joined_date, appearances, goals, assists, biography) VALUES
  -- Goalkeepers
  ('p1111111-1111-1111-1111-111111111111', 1, 'James', 'Hartley', 'GK', 'England', '1995-03-15', 192, 88, 'right', 'active', '2022-07-01', 89, 0, 2, 'Commanding presence in the box with exceptional shot-stopping ability. Former England U21 international.'),
  ('p2222222-2222-2222-2222-222222222222', 13, 'Marcus', 'Rashford', 'GK', 'England', '1998-11-22', 188, 84, 'right', 'active', '2023-01-15', 12, 0, 0, 'Promising young goalkeeper developed through the academy ranks.'),

  -- Defenders
  ('p3333333-3333-3333-3333-333333333333', 2, 'Kyle', 'Walker-Peters', 'DEF', 'England', '1997-04-13', 178, 74, 'right', 'active', '2021-08-15', 104, 3, 12, 'Versatile full-back with pace and tactical intelligence.'),
  ('p4444444-4444-4444-4444-444444444444', 3, 'Ben', 'White', 'DEF', 'England', '1997-10-08', 186, 81, 'right', 'active', '2022-07-01', 98, 4, 6, 'Composed centre-back comfortable on the ball.'),
  ('p5555555-5555-5555-5555-555555555555', 4, 'William', 'Saliba', 'DEF', 'France', '2001-03-24', 192, 85, 'right', 'active', '2023-07-01', 45, 2, 1, 'Dominant aerial presence with exceptional reading of the game.'),
  ('p6666666-6666-6666-6666-666666666666', 5, 'Kieran', 'Tierney', 'DEF', 'Scotland', '1997-06-05', 178, 75, 'left', 'active', '2022-01-15', 78, 1, 8, 'Energetic left-back with tremendous work rate and crossing ability.'),
  ('p7777777-7777-7777-7777-777777777777', 6, 'Gabriel', 'Magalhães', 'DEF', 'Brazil', '1997-12-19', 190, 87, 'left', 'active', '2023-07-01', 52, 5, 2, 'Aggressive defender with excellent positioning and leadership.'),
  ('p8888888-8888-8888-8888-888888888888', 12, 'Takehiro', 'Tomiyasu', 'DEF', 'Japan', '1998-11-05', 187, 83, 'right', 'active', '2021-08-31', 67, 0, 4, 'Tactically astute defender capable of playing across the back line.'),

  -- Midfielders
  ('p9999999-9999-9999-9999-999999999999', 8, 'Martin', 'Ødegaard', 'MID', 'Norway', '1998-11-17', 178, 70, 'left', 'active', '2021-08-20', 112, 28, 34, 'Creative playmaker with exceptional vision and technical ability. Club captain.'),
  ('p0000000-0000-0000-0000-000000000000', 10, 'Bukayo', 'Saka', 'MID', 'England', '2001-09-05', 180, 72, 'left', 'active', '2018-07-01', 156, 42, 38, 'Academy graduate turned world-class winger. Versatile attacker.'),
  ('p1111111-2222-3333-4444-555555555555', 11, 'Gabriel', 'Martinelli', 'MID', 'Brazil', '2001-06-18', 178, 73, 'right', 'active', '2019-07-02', 134, 35, 22, 'Explosive forward with relentless pressing and clinical finishing.'),
  ('p2222222-3333-4444-5555-666666666666', 14, 'Thomas', 'Partey', 'MID', 'Ghana', '1993-06-13', 185, 77, 'right', 'active', '2020-10-05', 89, 5, 8, 'Powerful midfielder with exceptional ball retention and passing range.'),
  ('p3333333-4444-5555-6666-777777777777', 16, 'Declan', 'Rice', 'MID', 'England', '1999-01-14', 185, 80, 'right', 'active', '2023-07-15', 48, 3, 7, 'Defensive midfield anchor with leadership qualities.'),
  ('p4444444-5555-6666-7777-888888888888', 17, 'Fabio', 'Vieira', 'MID', 'Portugal', '2000-05-30', 170, 63, 'left', 'active', '2022-06-21', 34, 2, 6, 'Technical midfielder with excellent set-piece delivery.'),
  ('p5555555-6666-7777-8888-999999999999', 20, 'Jorginho', 'Frelo', 'MID', 'Italy', '1991-12-20', 178, 71, 'right', 'active', '2023-01-31', 41, 1, 9, 'Experienced deep-lying playmaker with exceptional composure.'),

  -- Forwards
  ('p6666666-7777-8888-9999-000000000000', 9, 'Gabriel', 'Jesus', 'FWD', 'Brazil', '1997-04-03', 175, 73, 'right', 'active', '2022-07-04', 78, 26, 14, 'Clinical striker with intelligent movement and link-up play.'),
  ('p7777777-8888-9999-0000-111111111111', 15, 'Eddie', 'Nketiah', 'FWD', 'England', '1999-05-30', 176, 71, 'right', 'active', '2017-07-01', 92, 22, 5, 'Academy graduate with natural goalscoring instincts.'),
  ('p8888888-9999-0000-1111-222222222222', 19, 'Leandro', 'Trossard', 'FWD', 'Belgium', '1994-12-04', 172, 68, 'right', 'active', '2023-01-20', 56, 12, 11, 'Versatile attacker capable of playing across the front line.')
ON CONFLICT DO NOTHING;

-- Demo Matches (Current Season)
INSERT INTO matches (id, competition_id, season_id, home_team_id, away_team_id, match_date, kickoff_time, venue, status, home_score, away_score, referee, attendance) VALUES
  -- Completed matches
  ('m1111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '2024-08-17', '15:00:00', 'Sankara Stadium', 'completed', 3, 1, 'Michael Oliver', 52000),
  ('m2222222-2222-2222-2222-222222222222', '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2024-08-24', '17:30:00', 'Riverside Stadium', 'completed', 0, 2, 'Anthony Taylor', 48500),
  ('m3333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'dddddddd-dddd-dddd-dddd-dddddddddddd', '2024-08-31', '14:00:00', 'Sankara Stadium', 'completed', 2, 2, 'Chris Kavanagh', 52000),
  ('m4444444-4444-4444-4444-444444444444', '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2024-09-14', '16:30:00', 'Westminster Arena', 'completed', 1, 3, 'Paul Tierney', 45200),
  ('m5555555-5555-5555-5555-555555555555', '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '2024-09-21', '12:30:00', 'Sankara Stadium', 'completed', 4, 0, 'Simon Hooper', 52000),

  -- Upcoming matches
  ('m6666666-6666-6666-6666-666666666666', '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2025-01-18', '15:00:00', 'Riverside Stadium', 'upcoming', NULL, NULL, NULL, NULL),
  ('m7777777-7777-7777-7777-777777777777', '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'dddddddd-dddd-dddd-dddd-dddddddddddd', '2025-01-25', '17:30:00', 'Sankara Stadium', 'upcoming', NULL, NULL, NULL, NULL),
  ('m8888888-8888-8888-8888-888888888888', '55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '2025-02-08', '19:45:00', 'Sankara Stadium', 'upcoming', NULL, NULL, NULL, NULL)
ON CONFLICT DO NOTHING;

-- Match Events for completed matches
-- Match 1: SNK 3-1 LCY
INSERT INTO match_events (match_id, player_id, team_id, type, minute, description) VALUES
  ('m1111111-1111-1111-1111-111111111111', 'p9999999-9999-9999-9999-999999999999', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 23, 'Right footed shot from outside the box'),
  ('m1111111-1111-1111-1111-111111111111', 'p6666666-7777-8888-9999-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 45, 'Header from close range'),
  ('m1111111-1111-1111-1111-111111111111', 'p0000000-0000-0000-0000-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 67, 'Left footed shot from centre of box'),
  ('m1111111-1111-1111-1111-111111111111', 'p0000000-0000-0000-0000-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 23, 'Through ball'),
  ('m1111111-1111-1111-1111-111111111111', 'p9999999-9999-9999-9999-999999999999', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 45, 'Cross'),
  ('m1111111-1111-1111-1111-111111111111', 'p1111111-2222-3333-4444-555555555555', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 67, 'Cutback'),
  ('m1111111-1111-1111-1111-111111111111', 'p2222222-3333-4444-5555-666666666666', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'yellow_card', 34, 'Tactical foul'),
  -- Opposition goal
  ('m1111111-1111-1111-1111-111111111111', 'p0000000-0000-0000-0000-000000000000', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'goal', 78, 'Penalty');

-- Match 2: THM 0-2 SNK
INSERT INTO match_events (match_id, player_id, team_id, type, minute, description) VALUES
  ('m2222222-2222-2222-2222-222222222222', 'p6666666-7777-8888-9999-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 12, 'Right footed shot from centre of box'),
  ('m2222222-2222-2222-2222-222222222222', 'p1111111-2222-3333-4444-555555555555', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 56, 'Left footed shot from left side of box'),
  ('m2222222-2222-2222-2222-222222222222', 'p0000000-0000-0000-0000-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 12, 'Low cross'),
  ('m2222222-2222-2222-2222-222222222222', 'p9999999-9999-9999-9999-999999999999', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 56, 'Through ball'),
  ('m2222222-2222-2222-2222-222222222222', 'p3333333-4444-5555-6666-777777777777', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'yellow_card', 41, 'Dissent');

-- Match 3: SNK 2-2 RKN
INSERT INTO match_events (match_id, player_id, team_id, type, minute, description) VALUES
  ('m3333333-3333-3333-3333-333333333333', 'p6666666-7777-8888-9999-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 18, 'Penalty'),
  ('m3333333-3333-3333-3333-333333333333', 'p8888888-9999-0000-1111-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 89, 'Left footed shot from outside box'),
  ('m3333333-3333-3333-3333-333333333333', 'p0000000-0000-0000-0000-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 89, 'Cross'),
  ('m3333333-3333-3333-3333-333333333333', 'p2222222-3333-4444-5555-666666666666', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'yellow_card', 52, 'Late challenge'),
  ('m3333333-3333-3333-3333-333333333333', 'p4444444-5555-6666-7777-888888888888', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'yellow_card', 76, 'Time wasting');

-- Match 4: WES 1-3 SNK
INSERT INTO match_events (match_id, player_id, team_id, type, minute, description) VALUES
  ('m4444444-4444-4444-4444-444444444444', 'p0000000-0000-0000-0000-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 5, 'Early strike'),
  ('m4444444-4444-4444-4444-444444444444', 'p1111111-2222-3333-4444-555555555555', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 32, 'Counter-attack finish'),
  ('m4444444-4444-4444-4444-444444444444', 'p8888888-9999-0000-1111-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 74, 'Substitute impact'),
  ('m4444444-4444-4444-4444-444444444444', 'p9999999-9999-9999-9999-999999999999', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 5, 'Corner delivery'),
  ('m4444444-4444-4444-4444-444444444444', 'p6666666-7777-8888-9999-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 32, 'Hold-up play'),
  ('m4444444-4444-4444-4444-444444444444', 'p5555555-6666-7777-8888-999999999999', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 74, 'Through ball'),
  ('m4444444-4444-4444-4444-444444444444', 'p3333333-3333-3333-3333-333333333333', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'yellow_card', 28, 'Tactical foul');

-- Match 5: SNK 4-0 LCY
INSERT INTO match_events (match_id, player_id, team_id, type, minute, description) VALUES
  ('m5555555-5555-5555-5555-555555555555', 'p6666666-7777-8888-9999-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 15, 'Clinical finish'),
  ('m5555555-5555-5555-5555-555555555555', 'p0000000-0000-0000-0000-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 28, 'Solo run and finish'),
  ('m5555555-5555-5555-5555-555555555555', 'p1111111-2222-3333-4444-555555555555', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 52, 'Tap-in'),
  ('m5555555-5555-5555-5555-555555555555', 'p7777777-8888-9999-0000-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'goal', 85, 'Late substitute goal'),
  ('m5555555-5555-5555-5555-555555555555', 'p9999999-9999-9999-9999-999999999999', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 15, 'Vision pass'),
  ('m5555555-5555-5555-5555-555555555555', 'p8888888-9999-0000-1111-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 28, 'Cross'),
  ('m5555555-5555-5555-5555-555555555555', 'p0000000-0000-0000-0000-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 52, 'Cutback'),
  ('m5555555-5555-5555-5555-555555555555', 'p4444444-5555-6666-7777-888888888888', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'assist', 85, 'Corner');

-- Sponsors
INSERT INTO sponsors (id, name, slug, description, category, tier, contract_start, display_order, is_active) VALUES
  ('s1111111-1111-1111-1111-111111111111', 'Emirates', 'emirates', 'Official airline partner', 'main', 'platinum', '2023-07-01', 1, true),
  ('s2222222-2222-2222-2222-222222222222', 'Adidas', 'adidas', 'Official kit supplier', 'technical', 'platinum', '2022-07-01', 2, true),
  ('s3333333-3333-3333-3333-333333333333', 'Visit Rwanda', 'visit-rwanda', 'Tourism partner', 'official', 'gold', '2023-01-01', 3, true),
  ('s4444444-4444-4444-4444-444444444444', 'EA Sports', 'ea-sports', 'Gaming partner', 'official', 'gold', '2023-07-01', 4, true),
  ('s5555555-5555-5555-5555-555555555555', 'Mastercard', 'mastercard', 'Payment partner', 'official', 'silver', '2024-01-01', 5, true),
  ('s6666666-6666-6666-6666-666666666666', 'Cadbury', 'cadbury', 'Confectionery partner', 'official', 'silver', '2024-01-01', 6, true),
  ('s7777777-7777-7777-7777-777777777777', 'BT Sport', 'bt-sport', 'Broadcast partner', 'media', 'gold', '2023-08-01', 7, true),
  ('s8888888-8888-8888-8888-888888888888', 'Sky Sports', 'sky-sports', 'Broadcast partner', 'media', 'gold', '2023-08-01', 8, true)
ON CONFLICT DO NOTHING;

-- Demo News Articles
INSERT INTO news_articles (id, category_id, author_id, title, slug, excerpt, content, status, published_at, is_featured, meta_title, meta_description) VALUES
  ('n1111111-1111-1111-1111-111111111111', '88888888-8888-8888-8888-888888888888', 'p1111111-1111-1111-1111-111111111111', 'Sankara Nationals Announce New Academy Partnership', 'new-academy-partnership', 'The club is delighted to announce a groundbreaking partnership with a leading youth development organisation.', '<p>Sankara Nationals Football Club is proud to announce a new strategic partnership with Elite Youth Development, a world-renowned organisation specialising in nurturing young football talent.</p><p>The partnership will see the club''s academy benefit from cutting-edge coaching methodologies, sports science support, and a global scouting network.</p><p>"This partnership represents our commitment to developing the next generation of Sankara stars," said the Club Director. "We are investing heavily in our youth infrastructure to ensure a sustainable pipeline of talent for years to come."</p>', 'published', '2025-01-10 10:00:00+00', true, 'New Academy Partnership Announced | Sankara Nationals', 'Sankara Nationals announce new academy partnership with Elite Youth Development'),
  ('n2222222-2222-2222-2222-222222222222', '99999999-9999-9999-9999-999999999999', 'p1111111-1111-1111-1111-111111111111', 'Match Preview: Sankara Nationals vs Royal Kensington', 'preview-snk-vs-rkn', 'All you need to know ahead of Saturday''s Premier League clash at Sankara Stadium.', '<p>Sankara Nationals return to Premier League action this Saturday as they welcome Royal Kensington to Sankara Stadium.</p><p>The team comes into the match on the back of an impressive 4-0 victory over London City FC, with Gabriel Jesus netting a brace.</p><p>Team News: Martin Ødegaard is expected to return to the starting XI after missing the midweek cup tie. William Saliba remains a doubt with a minor knock.</p><p>Head-to-Head: Sankara have won 3 of the last 5 meetings, with Royal Kensington yet to win at the new Sankara Stadium.</p>', 'published', '2025-01-17 14:00:00+00', false, 'Match Preview: SNK vs RKN | Sankara Nationals', 'Preview of Sankara Nationals vs Royal Kensington Premier League match'),
  ('n3333333-3333-3333-3333-333333333333', 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', 'p1111111-1111-1111-1111-111111111111', 'Match Report: Sankara Nationals 4-0 London City FC', 'report-snk-4-0-lcy', 'A dominant display sees Sankara Nationals thrash London City FC at Sankara Stadium.', '<p>Sankara Nationals produced a commanding performance to defeat London City FC 4-0 in front of a capacity crowd at Sankara Stadium.</p><p>Gabriel Jesus opened the scoring after 15 minutes with a clinical finish, before Bukayo Saka doubled the lead with a stunning solo effort.</p><p>The second half saw Gabriel Martinelli tap in from close range, and substitute Eddie Nketiah rounded off the scoring with a late goal.</p><p>"It was a complete performance," said the manager. "We controlled the game from start to finish and took our chances clinically."</p>', 'published', '2025-01-15 22:00:00+00', true, 'Match Report: SNK 4-0 LCY | Sankara Nationals', 'Sankara Nationals 4-0 London City FC match report'),
  ('n4444444-4444-4444-4444-444444444444', 'bbbbbbbb-cccc-dddd-eeee-ffffffffffff', 'p1111111-1111-1111-1111-111111111111', 'Transfer News: Sankara Nationals Complete Signing of Midfield Maestro', 'transfer-midfield-maestro', 'The club has completed the signing of a world-class midfielder on a long-term contract.', '<p>Sankara Nationals are delighted to confirm the signing of a highly-rated midfielder from a top European club.</p><p>The 24-year-old has signed a five-year contract and will wear the number 17 shirt.</p><p>"He is a player we have admired for a long time," said the Sporting Director. "His technical ability, vision, and work rate make him a perfect fit for our style of play."</p><p>The player will be available for selection for Saturday''s match against Royal Kensington.</p>', 'published', '2025-01-12 09:00:00+00', false, 'Transfer Complete: Midfield Signing | Sankara Nationals', 'Sankara Nationals complete midfield signing'),
  ('n5555555-5555-5555-5555-555555555555', 'cccccccc-dddd-eeee-ffff-000000000000', 'p1111111-1111-1111-1111-111111111111', 'Academy Star Signs First Professional Contract', 'academy-star-pro-contract', 'Highly-rated 17-year-old midfielder commits his future to the club.', '<p>Sankara Nationals are pleased to announce that academy graduate Ethan Mbappé has signed his first professional contract with the club.</p><p>The 17-year-old attacking midfielder has been with the club since the age of 8 and has progressed through every age group.</p><p>"It''s a dream come true," said Mbappé. "I''ve grown up at this club and I want to make my mark here."</p><p>The youngster has already trained with the first team on several occasions and is highly rated by the coaching staff.</p>', 'published', '2025-01-08 11:00:00+00', false, 'Academy Star Signs Pro Contract | Sankara Nationals', 'Academy graduate Ethan Mbappé signs first professional contract')
ON CONFLICT DO NOTHING;

-- Demo League Standings (will be auto-calculated from matches, but provide initial data)
INSERT INTO league_standings (competition_id, season_id, team_id, position, played, won, drawn, lost, goals_for, goals_against, goal_difference, points, form) VALUES
  ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 1, 5, 4, 1, 0, 14, 3, 11, 13, 'WDWWW'),
  ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 2, 5, 3, 1, 1, 8, 5, 3, 10, 'WWDWL'),
  ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 3, 5, 2, 2, 1, 7, 6, 1, 8, 'DWLWD'),
  ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 4, 5, 1, 2, 2, 6, 9, -3, 5, 'LDDLL'),
  ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 5, 5, 0, 2, 3, 4, 12, -8, 2, 'LLLLD')
ON CONFLICT DO NOTHING;