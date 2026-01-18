# Nixon Store OTP Viewer

## Purpose

Web application untuk melihat kode OTP Canva Premium tanpa perlu login. Digunakan untuk bisnis reseller akun Canva Premium, memungkinkan customer melihat OTP yang dikirim ke email mereka.

## Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | Astro.js + Tailwind CSS |
| Backend | Cloudflare Workers |
| Database | Cloudflare D1 (SQLite) |
| Email | Cloudflare Email Routing |
| Hosting | Cloudflare Pages |

## Key Files

- `astro.config.mjs` - Astro configuration dengan Tailwind dan Cloudflare adapter
- `wrangler.toml` - Cloudflare Workers configuration (API worker)
- `package.json` - Project dependencies
- `tsconfig.json` - TypeScript configuration
- `README.md` - Project documentation
- `CLOUDFLARE_SETUP.md` - Panduan deployment ke Cloudflare

## Subdirectories

- `src/` - Frontend source code (Astro components, pages, styles) - see [src/AGENTS.md](src/AGENTS.md)
- `workers/` - Cloudflare Workers (API dan Email) - see [workers/AGENTS.md](workers/AGENTS.md)
- `database/` - Database schema dan migrations - see [database/AGENTS.md](database/AGENTS.md)
- `public/` - Static assets (favicon, sounds) - see [public/AGENTS.md](public/AGENTS.md)

## For AI Agents

### Architecture Overview

```
Customer → Web (niqxonstore.tech) → API Worker → D1 Database
                                                      ↑
Canva Email → yejufav.tech → Email Routing → Email Worker
```

### Key Concepts

1. **Email Filtering**: Hanya OTP/verification yang disimpan. Reset password, change email, dan marketing DIBLOKIR.
2. **Rate Limiting**: 60 req/min per IP, 20 req/min per email
3. **Auto-cleanup**: Email dihapus otomatis setelah 1 jam via cron
4. **Multi-domain**: Bisa menambah domain email baru via database

### Working Guidelines

- Frontend menggunakan vanilla JS (tidak ada framework JS)
- Styles menggunakan Tailwind CSS v4 dengan `@import "tailwindcss"`
- Workers ditulis dalam TypeScript
- UI dalam Bahasa Indonesia
- Design mengikuti Apple-inspired aesthetic

### Important Patterns

- **OTP Extraction**: Regex patterns di `workers/email-worker/index.ts`
- **Filter Logic**: Check OTP patterns FIRST, then block patterns
- **Polling**: Smart polling dengan visibility API dan exponential backoff

## Dependencies

- `@astrojs/cloudflare` - Cloudflare Pages adapter
- `@tailwindcss/vite` - Tailwind CSS v4 Vite plugin
- `postal-mime` - Email MIME parsing
- `wrangler` - Cloudflare CLI

## Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
wrangler deploy  # Deploy API worker
```
