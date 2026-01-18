<!-- Parent: ../AGENTS.md -->
# workers/api-worker/

## Purpose

REST API Worker untuk Nixon Store OTP Viewer. Menyediakan endpoints untuk frontend dan menjalankan cron cleanup.

## Key Files

- `index.ts` - Main worker dengan:
  - `GET /api/emails?email=xxx` - Get emails untuk alamat tertentu
  - `GET /api/domains` - Get daftar domain aktif
  - `GET /api/health` - Health check
  - Cron handler untuk cleanup

## For AI Agents

### API Endpoints

```typescript
// Get emails
GET /api/emails?email=user@domain.com
Response: { emails: [...], count: number }

// Get active domains
GET /api/domains
Response: { domains: ["yejufav.tech", ...] }

// Health check
GET /api/health
Response: { status: "ok", timestamp: "..." }
```

### Rate Limiting

```typescript
const RATE_LIMITS = {
  perIP: { maxRequests: 60, windowSeconds: 60 },
  perEmail: { maxRequests: 20, windowSeconds: 60 },
};
```

Returns 429 when exceeded.

### Cron Cleanup

Configured in root `wrangler.toml`:
```toml
[triggers]
crons = ["*/10 * * * *"]  # Every 10 minutes
```

Deletes:
- Emails older than 1 hour
- Rate limit entries older than 1 hour

### Error Responses

All errors return JSON with Indonesian messages:
```json
{ "error": "Terlalu banyak permintaan. Coba lagi dalam 1 menit." }
```

### Deployment

```bash
# From project root
wrangler deploy
```

### Important Functions

- `checkRateLimit(db, ip, email)` - Check and record rate limit
- `validateEmail(email, db)` - Validate email format and domain
- `cleanupOldData(db)` - Batch delete old records
- `corsHeaders()` - CORS headers for frontend
