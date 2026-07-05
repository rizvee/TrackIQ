# Changelog

All notable changes to TrackIQ are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.2.0] - 2026-07-05

### Added
- Meta Ads OAuth connection flow: Connect / Callback handlers (`app/api/integrations/meta/connect/route.ts` and `app/api/integrations/meta/callback/route.ts`)
- Token encryption and decryption utility (`lib/utils/encryption.ts`) using `aes-256-gcm` derived from `NEXTAUTH_SECRET`
- Meta Marketing API Client helper class (`lib/meta/client.ts`) and TypeScript types (`lib/meta/types.ts`)
- Meta summary metrics endpoint (`app/api/dashboard/meta/summary/route.ts`) retrieving last 30 days spend, impressions, clicks, CTR, and campaigns list
- Stateful `MetaConnectButton` and `MetaMetricsCard` dashboard components showing KPIs and campaign lists
- Added unique constraints on `public.integrations (workspace_id, type)` and `public.meta_accounts (account_id)`

## [0.1.0] - 2026-07-05

### Added
- Protected routes using Next.js middleware with Supabase session refresh
- Sign-in and sign-up with email and password via Server Actions
- Auth callback handler with workspace checks and redirects
- Workspace creation onboarding form with automatic URL slug generation
- Dashboard layout shell with collapsible sidebar navigation, profile info, and Sign Out action
- Dashboard overview page with placeholder integration cards for Meta Ads, GA4, and Conversions API
- Custom `useAuth` hook for client-side state monitoring
- Supabase project connected (`llfurkeyaoqnibqyafnb`)
- Database schema: 11 tables with full RLS policies (`users`, `workspaces`, `workspace_members`, `integrations`, `meta_accounts`, `ga4_properties`, `capi_configs`, `reports`, `recommendations`, `subscriptions`, `audit_logs`)
- Auto user creation trigger `on_auth_user_created` on authentication signup
- Auth configuration (email/password enabled, email confirmations disabled for dev)
- Environment variables configured locally in `.env.local`
- Next.js 16 App Router project scaffold with TypeScript strict mode
- TailwindCSS v4 configuration
- shadcn/ui initialization with default theme
- Route groups: `(auth)`, `(dashboard)`, `(marketing)`
- Supabase browser client (`lib/supabase/client.ts`) — singleton pattern
- Supabase server client (`lib/supabase/server.ts`) — per-request with cookies() integration
- Full domain type definitions (`types/index.ts`): User, Workspace, Integration, MetaAccount, GA4Property, CAPIStatus, Report, Recommendation, Subscription and all related enums
- `.env.local.example` documenting all required environment variables
- Directory structure for `lib/meta`, `lib/ga4`, `lib/capi`, `lib/payments`, `components/dashboard`, `components/auth`, `hooks`
- Public documentation: `README.md`, `docs/CHANGELOG.md`, `docs/index.md`
- `.gitignore` covering AI workflow files, environment secrets, build outputs

