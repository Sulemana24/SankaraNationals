# Sankara Nationals Football Club Website & Admin Dashboard

A professional, modern football club website with comprehensive content management and club administration dashboard.

## Features

### Public Website
- **Homepage** - Hero section, next match, latest result, league standings, news, featured players, fixtures, club identity, sponsors, newsletter
- **About/Club** - History, mission, values, management, stadium, academy
- **Players/Squad** - Organized by position (GK, DEF, MID, FWD) with detailed player profiles
- **Fixtures & Results** - Complete fixture list with filtering by competition/season
- **League Table** - Professional standings with form guide
- **News & Media** - Articles, match previews/reports, transfers, galleries, videos
- **Membership** - Registration, categories, benefits
- **Contact** - Form, club details, social media, map
- **Sponsors** - Partner showcase with categories and tiers

### Admin Dashboard (`/admin`)
- **Dashboard** - Statistics, charts, recent matches, top scorers, activity feed
- **Player Management** - CRUD, photos, squad numbers, positions, status, statistics
- **Match Management** - Fixtures, results, events (goals, cards, subs), reports
- **Competition Management** - Leagues, cups, seasons, auto-calculated standings
- **News CMS** - Articles, categories, drafts, scheduling, featured images
- **Membership Management** - Applications, approvals, categories, exports
- **Sponsor Management** - Logos, categories, tiers, contracts
- **Media Management** - Galleries, images, videos, organization
- **Settings** - Club info, colors, social links, hero content
- **User & Role Management** - RBAC with 5 roles (Super Admin, Club Admin, Media Manager, Team Manager, Membership Officer)

## Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS 4
- **UI Components**: Radix UI primitives, custom component library
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Forms**: React Hook Form + Zod
- **Notifications**: React Hot Toast
- **Backend**: Supabase (PostgreSQL, Auth, Storage, RLS)
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. Navigate to the project:
```bash
cd sankara-nationals
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```
Edit `.env.local` with your Supabase credentials.

4. Set up Supabase:
   - Create a new Supabase project
   - Run the migration in `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor
   - Run the seed data in `supabase/seed.sql` (optional, for demo content)
   - Enable Email/Password authentication in Supabase Auth settings
   - Create a storage bucket named `club-assets` for images

5. Start development server:
```bash
npm run dev
```

Visit `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the admin dashboard.

### Demo Admin Login
- Email: `admin@sankaranationals.com`
- Password: `admin123`

## Project Structure

```
src/
├── app/
│   ├── (public)/           # Public website routes
│   │   ├── page.tsx        # Homepage
│   │   ├── about/          # Club info
│   │   ├── players/        # Squad & profiles
│   │   ├── fixtures/       # Upcoming matches
│   │   ├── results/        # Completed matches
│   │   ├── league-table/   # Standings
│   │   ├── news/           # Articles & media
│   │   ├── membership/     # Registration
│   │   ├── contact/        # Contact form
│   │   └── sponsors/       # Partners
│   ├── (admin)/            # Admin dashboard routes
│   │   ├── layout.tsx      # Admin layout with sidebar
│   │   ├── dashboard/      # Overview
│   │   ├── players/        # Player management
│   │   ├── matches/        # Match management
│   │   ├── competitions/   # Competition management
│   │   ├── news/           # News CMS
│   │   ├── membership/     # Membership management
│   │   ├── sponsors/       # Sponsor management
│   │   ├── media/          # Media management
│   │   ├── settings/       # Club settings
│   │   ├── users/          # User management
│   │   └── login/          # Auth
│   ├── globals.css         # Global styles & design tokens
│   ├── layout.tsx          # Root layout
│   └── middleware.ts       # Auth middleware
├── components/
│   ├── ui/                 # Reusable UI components
│   ├── public/             # Public website components
│   ├── admin/              # Admin-specific components
│   └── forms/              # Form components
├── lib/
│   ├── supabase/           # Supabase clients
│   ├── utils.ts            # Utility functions
│   ├── theme.ts            # Design tokens
│   ├── validations/        # Zod schemas
│   └── hooks/              # Custom hooks
├── hooks/                  # React hooks
└── types/                  # TypeScript types
```

## Database Schema

Key tables:
- `profiles` - User profiles with roles
- `teams` - Clubs (including Sankara Nationals)
- `players` - Player profiles
- `matches` - Fixtures and results
- `match_events` - Goals, cards, substitutions
- `competitions` - Leagues, cups
- `seasons` - Competition seasons
- `league_standings` - Auto-calculated standings
- `news_articles` / `news_categories` - CMS
- `memberships` / `membership_categories` - Membership system
- `sponsors` - Partner management
- `media_galleries` / `media_items` - Media library
- `club_settings` - Site configuration
- `notifications` / `activity_logs` - System

Row Level Security (RLS) policies protect all tables with role-based access.

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production

```
NEXT_PUBLIC_SUPABASE_URL=your_production_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_production_service_role_key
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

## Customization

### Club Colors
Edit CSS custom properties in `src/app/globals.css`:
```css
:root {
  --color-primary: #1a1a2e;      /* Midnight navy */
  --color-secondary: #e94560;    /* Crimson red */
  --color-accent: #f0a500;       /* Gold */
}
```

Or update dynamically via the admin Settings page.

### Club Information
Manage via Admin Dashboard → Settings, or edit `club_settings` table directly.

## Scripts

```bash
npm run dev        # Development server
npm run build      # Production build
npm run start      # Production server
npm run lint       # ESLint
```

## License

MIT License - feel free to use for your own club!

## Support

For issues or feature requests, please open a GitHub issue.