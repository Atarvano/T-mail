<!-- Generated: 2026-01-18 | Updated: 2026-01-18 -->

# Nixon Mail

## Purpose

Temporary email service web application that allows users to receive OTP codes and emails anonymously. Built with Astro and deployed on Cloudflare Pages with Cloudflare Workers for email processing.

## Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | Astro.js + Tailwind CSS |
| Backend | Cloudflare Workers + Astro API Routes |
| Database | Cloudflare D1 (SQLite) |
| Email | Cloudflare Email Routing |
| Hosting | Cloudflare Pages |

## Key Files

| File | Description |
|------|-------------|
| `astro.config.mjs` | Astro configuration with Tailwind and Cloudflare adapter (static output) |
| `wrangler.toml` | Cloudflare Workers configuration for mailtemp-api worker |
| `package.json` | Project dependencies (Astro 5.16.11, Tailwind CSS 4.1.18) |
| `tsconfig.json` | TypeScript configuration extending Astro strict config |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `src/` | Frontend source code (see `src/AGENTS.md`) |
| `workers/` | Cloudflare Workers (see `workers/AGENTS.md`) |
| `database/` | Database schema and migrations (see `database/AGENTS.md`) |
| `public/` | Static assets (see `public/AGENTS.md`) |

## For AI Agents

### Architecture Overview

```
┌─────────────────┐     ┌──────────────────┐
│  Astro Frontend │────▶│  API Routes      │
│  (Static Pages) │     │  (/api/*)        │
└─────────────────┘     └──────────────────┘
                               │
                               ▼
                        ┌──────────────────┐
                        │  Cloudflare D1   │
                        │  (Database)      │
                        └──────────────────┘
                               ▲
                               │
┌─────────────────┐     ┌──────────────────┐
│  Incoming Email │────▶│  Email Worker    │
│  (SMTP)         │     │  (Parse & Store) │
└─────────────────┘     └──────────────────┘
```

### Design System
- **Theme**: Apple Light Mode inspired
- **Primary Color**: #0071E3 (Apple Blue)
- **Font**: Inter (Google Fonts)
- **Responsive**: Mobile-first (320px to 1920px)

### Key Concepts

1. **Email Filtering**: Only OTP/verification emails are stored
2. **Rate Limiting**: 60 req/min per IP, 20 req/min per email
3. **Auto-cleanup**: Emails deleted after 1 hour via cron (runs every 10 minutes)
4. **Multi-domain**: Can add new email domains via database

### Working Guidelines

- Frontend uses vanilla JS (no JS framework)
- Styles use Tailwind CSS v4 with `@import "tailwindcss"`
- Workers written in TypeScript
- UI in English (Apple-style)
- Responsive design with `sm:` breakpoints

## Dependencies

### External
- `astro` (^5.16.11) - Web framework
- `@astrojs/cloudflare` (^12.6.12) - Cloudflare Pages adapter
- `tailwindcss` (^4.1.18) - CSS framework
- `@tailwindcss/vite` (^4.1.18) - Tailwind Vite plugin
- `wrangler` (^4.59.2) - Cloudflare CLI (dev dependency)
- `postal-mime` (^2.7.3) - Email MIME parsing (dev dependency)

## Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
wrangler deploy  # Deploy API worker
```

<!-- MANUAL: Deployment notes -->
## Deployment

1. **Frontend**: Cloudflare Pages (auto-deploy from git)
2. **API Worker**: `wrangler deploy` in `/workers/api-worker`
3. **Email Worker**: `wrangler deploy` in `/workers/email-worker`
4. **Database**: D1 database via Cloudflare dashboard
