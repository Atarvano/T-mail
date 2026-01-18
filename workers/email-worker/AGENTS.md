<!-- Parent: ../AGENTS.md -->
# workers/email-worker/

**Updated: 2026-01-18**

## Purpose

Email Worker for receiving emails via Cloudflare Email Routing, parsing, filtering, and saving OTPs to the database.

## Key Files

- `index.ts` - Main email worker with:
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
2. Check BLOCKED patterns (only in subject for safety)
3. Check other ALLOWED patterns
4. Default: discard unknown emails

### OTP Extraction Patterns

```typescript
const CANVA_OTP_PATTERNS = [
  /your\s+(?:verification\s+)?code\s+is[:\s]+(\d{4,8})/i,
  /verification\s+code[:\s]+(\d{4,8})/i,
  /enter\s+(?:this\s+)?code[:\s]+(\d{4,8})/i,
  /code[:\s]+(\d{6})\b/i,
  /\b(\d{6})\b/,
];
```

### ALLOWED Patterns

- verification code, verify your, OTP
- login code, one-time password/code/pin
- new device/login/sign-in
- sign-in attempt/detected/from
- login attempt/detected/from/notification
- confirm your login/identity/account

### BLOCKED Patterns

- reset password, change password, forgot password, new password
- change email, update email, new email address
- account recovery
- newsletter, promo, marketing, unsubscribe

### Deployment

```bash
cd workers/email-worker
wrangler deploy
```

### Connecting to Email Routing

1. In Cloudflare Dashboard → Email Routing
2. Create catch-all rule
3. Action: Send to Worker → `mailtemp-email`

### Important Notes

- Uses `postal-mime` library for MIME parsing
- Prefers text/plain body, falls back to stripped HTML
- Logs all activity for debugging (`console.log` with JSON format)
- Worker name: `mailtemp-email`
- Saves up to 500 characters of body preview
- OTP codes are masked in logs (e.g., "12****" instead of "123456")

### Important Functions

- `extractOTP(text)` - Extract OTP code from text using multiple patterns
- `shouldSaveEmail(subject, body)` - Determine if email should be saved based on patterns
- `htmlToText(html)` - Convert HTML to plain text (strips tags, scripts, styles)
- `log(level, message, data)` - Structured JSON logging
