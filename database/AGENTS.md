<!-- Parent: ../AGENTS.md -->
# database/

## Purpose

Database schema dan migrations untuk Cloudflare D1 (SQLite).

## Key Files

- `schema.sql` - Initial database schema dengan tabel:
  - `domains` - Daftar domain email yang aktif
  - `emails` - Email/OTP yang diterima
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

- Gunakan `IF NOT EXISTS` untuk CREATE TABLE agar idempotent
- Email auto-deleted setelah 1 jam via cron di API Worker
- Rate limit entries juga di-cleanup bersama emails
