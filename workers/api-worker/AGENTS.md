<!-- Parent: ../AGENTS.md -->
# workers/api-worker/

**Updated: 2026-01-18**

## Purpose

REST API Worker for Nixon Store OTP Viewer. Provides endpoints for the frontend and runs cron cleanup tasks.

## Key Files

- `index.ts` - Main worker with:
  - `GET /api/emails?email=xxx` - Get emails for a specific address
  - `GET /api/domains` - Get list of active domains
  - `GET /api/health` - Health check endpoint
  - Cron handler for cleanup tasks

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

All errors return JSON (some messages in Indonesian):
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
- `cleanupOldData(db)` - Batch delete old records (100 at a time)
- `corsHeaders()` - CORS headers for frontend
- `jsonResponse(data, status)` - Consistent JSON responses
- `errorResponse(message, status)` - Consistent error responses

### CORS Configuration

- `Access-Control-Allow-Origin: *` - All origins allowed
- `Access-Control-Allow-Methods: GET, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type`
