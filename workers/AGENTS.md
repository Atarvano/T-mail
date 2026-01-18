<!-- Parent: ../AGENTS.md -->
# workers/

**Updated: 2026-01-18**

## Purpose

Cloudflare Workers for backend functionality. Consists of two separate workers:
1. **Email Worker** - Receives and processes emails from Cloudflare Email Routing
2. **API Worker** - Provides REST API for the frontend

## Key Files

No files directly in this directory.

## Subdirectories

- `api-worker/` - REST API endpoints, rate limiting, cron cleanup - see [api-worker/AGENTS.md](api-worker/AGENTS.md)
- `email-worker/` - Email receiving, parsing, filtering, OTP extraction - see [email-worker/AGENTS.md](email-worker/AGENTS.md)

## For AI Agents

### Deployment

Both workers are deployed separately:

```bash
# API Worker (from root)
wrangler deploy

# Email Worker
cd workers/email-worker && wrangler deploy
```

### Shared Database

Both workers use the same D1 database (`mailtemp-db`). Ensure `database_id` is identical in both `wrangler.toml` files.

### Worker Communication

Workers do not communicate directly. Flow:
1. Incoming email → Email Worker → Save to D1
2. Frontend request → API Worker → Query D1 → Response

### Important Notes

- Workers are written in TypeScript
- Use `env.DB` for D1 database access
- Email Worker uses `postal-mime` for parsing
- API Worker handles CORS and rate limiting
