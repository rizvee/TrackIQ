# TrackIQ

Ad analytics for small businesses running Meta Ads and Google Analytics 4. Connects both platforms in one dashboard, adds a Conversions API bridge with one click, and surfaces what's broken in your tracking setup.

## The Problem

Most small businesses running Facebook or Instagram ads have their Meta Ads Manager open in one tab and Google Analytics in another. The numbers never agree. CAPI is either not set up or misconfigured. Nobody has time to diagnose why.

TrackIQ pulls both into one place and tells you what's wrong.

## Current State

Early development. Not yet usable. Stage 1 (foundation) just completed — project structure, types, Supabase integration layer, and environment setup. Stage 2 is Supabase schema and authentication.

If you found this repo and are curious about the direction: see the roadmap below.

## Target Users

- Digital agencies in Bangladesh managing Meta Ads for e-commerce clients
- Small businesses running Facebook/Instagram ads without a data team
- Performance marketers who use both Meta and GA4 and want a single source of truth

## Stack

- **Next.js 16** (App Router, TypeScript strict)
- **Supabase** (Postgres, auth, realtime)
- **TailwindCSS v4** + shadcn/ui
- **Meta Marketing API v20+**
- **Google Analytics Data API v1**
- **Meta Conversions API**
- **SSLCommerz** (BDT payments) + **Stripe** (USD payments)
- Deployed on Vercel

## Setup

You will need:
- Node.js 20+
- pnpm (`npm install -g pnpm`)
- A Supabase project (free tier works)
- Meta App with Marketing API access
- GA4 service account credentials (optional for local dev)

```bash
git clone https://github.com/rizvee/TrackIQ.git
cd TrackIQ
pnpm install
cp .env.local.example .env.local
# Fill in .env.local with your credentials
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Right now it shows placeholder pages — that's expected until Stage 2.

## Environment Variables

See [`.env.local.example`](.env.local.example) for the full list. The only variables required to start the dev server are `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Roadmap

**Stage 1 — Foundation** ✅  
Project scaffold, folder structure, type definitions, Supabase client setup.

**Stage 2 — Auth + Schema** (next)  
Supabase migrations, RLS policies, sign-up/sign-in flows, workspace creation, route protection.

**Stage 3 — Meta Integration**  
Connect Meta ad account via OAuth, pull campaign + ad metrics, display in dashboard.

**Stage 4 — CAPI Bridge**  
One-click CAPI setup, event health monitoring, match quality score display, deduplication check.

**Stage 5 — GA4 Integration**  
Connect GA4 property via service account, pull traffic + conversion metrics.

**Stage 6 — AI Recommendations**  
Detect tracking misconfigurations and surface fix suggestions with severity ratings.

**Stage 7 — Billing**  
SSLCommerz for Bangladesh (BDT), Stripe for international (USD). Plan gating on integrations and recommendations.

## Contributing

Not accepting contributions yet. The codebase is in early development and changes significantly between stages.

## License

MIT
