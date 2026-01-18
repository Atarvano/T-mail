<!-- Parent: ../AGENTS.md -->
# workers/email-worker/

## Purpose

Email Worker untuk menerima email via Cloudflare Email Routing, parsing, filtering, dan menyimpan OTP ke database.

## Key Files

- `index.ts` - Main email worker dengan:
  - Email parsing (postal-mime)
  - OTP extraction
  - Email filtering (allow/block patterns)
  - Database insertion
- `wrangler.toml` - Worker-specific configuration

## For AI Agents

### Email Flow

```
Incoming Email → Cloudflare Email Routing → This Worker
                                              ↓
                                    Parse with postal-mime
                                              ↓
                                    Check filter patterns
                                              ↓
                              ┌─────────────┴─────────────┐
                           BLOCKED                      ALLOWED
                        (discard)                          ↓
                                                  Extract OTP code
                                                          ↓
                                                  Save to D1 database
```

### Filter Logic

**Priority Order:**
1. Check OTP patterns FIRST (e.g., "one-time password" is ALLOWED even though contains "password")
2. Check BLOCKED patterns (only in subject)
3. Check other ALLOWED patterns
4. Default: discard unknown emails

### OTP Extraction Patterns

```typescript
const CANVA_OTP_PATTERNS = [
  /your\s+(?:verification\s+)?code\s+is[:\s]+(\d{4,8})/i,
  /verification\s+code[:\s]+(\d{4,8})/i,
  /code[:\s]+(\d{6})\b/i,
];
```

### ALLOWED Patterns

- verification code, verify your, OTP
- login code, one-time password/code/pin
- new device/login/sign-in
- confirm your login/identity/account

### BLOCKED Patterns

- reset password, change password, forgot password
- change email, update email
- account recovery
- newsletter, promo, marketing

### Deployment

```bash
cd workers/email-worker
wrangler deploy
```

### Connecting to Email Routing

1. Di Cloudflare Dashboard → Email Routing
2. Create catch-all rule
3. Action: Send to Worker → `mailtemp-email`

### Important Notes

- Uses `postal-mime` for MIME parsing
- Prefers text/plain body, falls back to stripped HTML
- Logs all activity for debugging (`console.log`)
- Worker name: `mailtemp-email`
