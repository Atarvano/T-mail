<!-- Parent: ../AGENTS.md -->
# database/

**Updated:** 2026-01-18

## Purpose

Database schema and migrations for Cloudflare D1 (SQLite).

## Key Files

- `schema.sql` - Initial database schema with tables:
  - `domains` - List of active email domains
  - `emails` - Received emails/OTPs
  - `rate_limits` - Rate limiting tracking

## For AI Agents

### Schema Overview

```sql
domains (id, domain, active, created_at)
emails (id, to_email, from_email, subject, body_preview, otp_code, email_type, domain, created_at)
rate_limits (id, identifier, identifier_type, window_start)
```

### Running Migrations

```bash
# Local testing
wrangler d1 execute mailtemp-db --local --file=./database/schema.sql

# Production
wrangler d1 execute mailtemp-db --file=./database/schema.sql
```

### Adding New Domain

```sql
INSERT INTO domains (domain) VALUES ('newdomain.tech');
```

### Querying Data

```bash
wrangler d1 execute mailtemp-db --command="SELECT * FROM emails ORDER BY created_at DESC LIMIT 5;"
```

### Important Notes

- Use `IF NOT EXISTS` for CREATE TABLE to ensure idempotency
- Email auto-deleted after 1 hour via cron in API Worker
- Rate limit entries also cleaned up together with emails
