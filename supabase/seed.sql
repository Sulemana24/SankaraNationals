

BEGIN;


INSERT INTO public.club_settings (
  club_name,
  primary_color,
  secondary_color,
  accent_color,
  country
)
SELECT
  'Sankara Nationals',
  '#02167f',
  '#ffd014',
  '#ffffff',
  'Ghana'
WHERE NOT EXISTS (
  SELECT 1
  FROM public.club_settings
);


INSERT INTO public.news_categories (
  name,
  slug,
  description,
  color
)
VALUES
  (
    'Club News',
    'club-news',
    'Official club announcements and updates.',
    '#02167f'
  ),
  (
    'Match Previews',
    'match-previews',
    'Pre-match information and previews.',
    '#ffd014'
  ),
  (
    'Match Reports',
    'match-reports',
    'Reports and updates from completed matches.',
    '#02167f'
  ),
  (
    'Transfers',
    'transfers',
    'Verified player registration and transfer announcements.',
    '#ffd014'
  ),
  (
    'Academy',
    'academy',
    'Youth development and academy updates.',
    '#02167f'
  )
ON CONFLICT (slug) DO NOTHING;

COMMIT;

