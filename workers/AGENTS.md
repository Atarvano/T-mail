<!-- Parent: ../AGENTS.md -->
# workers/

## Purpose

Cloudflare Workers untuk backend functionality. Terdiri dari dua workers terpisah:
1. **Email Worker** - Menerima dan memproses email dari Cloudflare Email Routing
2. **API Worker** - Menyediakan REST API untuk frontend

## Key Files

Tidak ada file langsung di direktori ini.

## Subdirectories

- `api-worker/` - REST API endpoints, rate limiting, cron cleanup - see [api-worker/AGENTS.md](api-worker/AGENTS.md)
- `email-worker/` - Email receiving, parsing, filtering, OTP extraction - see [email-worker/AGENTS.md](email-worker/AGENTS.md)

## For AI Agents

### Deployment

Kedua workers di-deploy secara terpisah:

```bash
# API Worker (dari root)
wrangler deploy

# Email Worker
cd workers/email-worker && wrangler deploy
```

### Shared Database

Kedua workers menggunakan D1 database yang sama (`mailtemp-db`). Pastikan `database_id` sama di kedua `wrangler.toml`.

### Worker Communication

Workers tidak berkomunikasi langsung. Flow:
1. Email masuk → Email Worker → Save ke D1
2. Frontend request → API Worker → Query D1 → Response

### Important Notes

- Workers ditulis dalam TypeScript
- Gunakan `env.DB` untuk akses D1 database
- Email Worker menggunakan `postal-mime` untuk parsing
- API Worker handle CORS dan rate limiting
