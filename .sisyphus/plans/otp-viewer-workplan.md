# Work Plan: Nixon Store OTP Viewer

**Project**: Web-based OTP Viewer untuk customer Canva Premium
**Brand**: Nixon Store
**Created**: 2026-01-18
**Updated**: 2026-01-18 (Post-Momus Review)

---

## 📋 Overview

Membangun web app yang memungkinkan customer melihat OTP dari email Canva tanpa perlu login. Email difilter hanya menampilkan OTP/verification code dan login alerts, memblokir reset password dan marketing emails.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    CLOUDFLARE (FREE TIER)               │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  📧 Email Routing (Multi-Domain)                        │
│  ├── yejufav.tech      ──┐                              │
│  ├── [future-domain]   ──┼──→ Email Worker              │
│  └── [future-domain]   ──┘                              │
│                              │                          │
│                              ▼                          │
│                    ┌─────────────────┐                  │
│                    │  Email Worker   │                  │
│                    │  - Parse email  │                  │
│                    │  - Extract OTP  │                  │
│                    │  - Filter type  │                  │
│                    └────────┬────────┘                  │
│                              │                          │
│                              ▼                          │
│                    ┌─────────────────┐                  │
│                    │   D1 Database   │                  │
│                    │   (SQLite)      │                  │
│                    └────────┬────────┘                  │
│                              │                          │
│                              ▼                          │
│                    ┌─────────────────┐                  │
│                    │   API Worker    │                  │
│                    │  - GET /emails  │                  │
│                    │  - Rate Limited │                  │
│                    │  - Cron Cleanup │                  │
│                    └────────┬────────┘                  │
│                              │                          │
│                              ▼                          │
│                    ┌─────────────────┐                  │
│                    │ Cloudflare Pages│                  │
│                    │   (Astro.js)    │                  │
│                    │ niqxonstore.tech│                  │
│                    └─────────────────┘                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## 🛠️ Tech Stack

| Component | Technology | Why |
|-----------|------------|-----|
| Frontend | Astro.js + Vanilla JS | Fast, simple, SSG |
| Styling | Tailwind CSS | Apple-inspired clean UI |
| API | Cloudflare Workers | Free, fast, edge |
| Database | Cloudflare D1 | Free SQLite, persistent |
| Email | Cloudflare Email Routing | Free, native integration |
| Email Parsing | **postal-mime** | Lightweight MIME parser for Workers |
| Hosting | Cloudflare Pages | Free, auto-deploy |

## 📁 Project Structure

```
mailtemp/
├── astro.config.mjs
├── package.json
├── wrangler.toml              # Cloudflare config (includes cron)
├── src/
│   ├── layouts/
│   │   └── Layout.astro       # Base layout
│   ├── pages/
│   │   └── index.astro        # Main page
│   ├── components/
│   │   ├── EmailInput.astro   # Email input form
│   │   ├── OTPCard.astro      # OTP display card
│   │   └── EmptyState.astro   # No emails state
│   ├── styles/
│   │   └── global.css         # Tailwind + custom
│   └── scripts/
│       └── polling.js         # Polling logic + sound
├── workers/
│   ├── email-worker/
│   │   ├── index.ts           # Email receiving worker
│   │   ├── parser.ts          # MIME parsing with postal-mime
│   │   ├── filter.ts          # Email filtering logic
│   │   └── extractor.ts       # OTP extraction logic
│   └── api-worker/
│       ├── index.ts           # API endpoints
│       ├── ratelimit.ts       # Rate limiting logic
│       └── cleanup.ts         # Cron cleanup handler
├── database/
│   └── schema.sql             # D1 schema
└── public/
    ├── sounds/
    │   └── notification.mp3   # OTP notification sound
    └── favicon.ico
```

## 📊 Database Schema

```sql
-- Tabel untuk tracking domain yang aktif
CREATE TABLE domains (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    domain TEXT NOT NULL UNIQUE,
    active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel untuk menyimpan email/OTP
CREATE TABLE emails (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    to_email TEXT NOT NULL,
    from_email TEXT,
    subject TEXT,
    body_preview TEXT,
    otp_code TEXT,                    -- Extracted OTP
    email_type TEXT NOT NULL,         -- 'otp' | 'login_alert'
    domain TEXT NOT NULL,             -- Domain yang menerima
    raw_headers TEXT,                 -- For debugging
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel untuk rate limiting
CREATE TABLE rate_limits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    identifier TEXT NOT NULL,         -- IP or email
    identifier_type TEXT NOT NULL,    -- 'ip' | 'email'
    request_count INTEGER DEFAULT 1,
    window_start DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(identifier, identifier_type)
);

-- Index untuk query cepat
CREATE INDEX idx_emails_to ON emails(to_email);
CREATE INDEX idx_emails_created ON emails(created_at);
CREATE INDEX idx_emails_domain ON emails(domain);
CREATE INDEX idx_rate_limits_identifier ON rate_limits(identifier, identifier_type);
CREATE INDEX idx_rate_limits_window ON rate_limits(window_start);

-- Insert domain awal
INSERT INTO domains (domain) VALUES ('yejufav.tech');
```

---

## 🔒 Security & Rate Limiting (NEW - From Momus Review)

### Rate Limiting Strategy

```typescript
// Rate limit configuration
const RATE_LIMITS = {
  perIP: {
    maxRequests: 60,      // 60 requests
    windowSeconds: 60,    // per minute
  },
  perEmail: {
    maxRequests: 20,      // 20 requests
    windowSeconds: 60,    // per minute per email
  }
};

// Implementation in API Worker
async function checkRateLimit(db: D1Database, ip: string, email: string): Promise<boolean> {
  const now = new Date();
  const windowStart = new Date(now.getTime() - 60000); // 1 minute ago

  // Check IP rate limit
  const ipCount = await db.prepare(`
    SELECT COUNT(*) as count FROM rate_limits
    WHERE identifier = ? AND identifier_type = 'ip'
    AND window_start > ?
  `).bind(ip, windowStart.toISOString()).first();

  if (ipCount.count >= RATE_LIMITS.perIP.maxRequests) {
    return false; // Rate limited
  }

  // Check email rate limit
  const emailCount = await db.prepare(`
    SELECT COUNT(*) as count FROM rate_limits
    WHERE identifier = ? AND identifier_type = 'email'
    AND window_start > ?
  `).bind(email, windowStart.toISOString()).first();

  if (emailCount.count >= RATE_LIMITS.perEmail.maxRequests) {
    return false; // Rate limited
  }

  // Record this request
  await db.prepare(`
    INSERT INTO rate_limits (identifier, identifier_type) VALUES (?, 'ip')
  `).bind(ip).run();

  await db.prepare(`
    INSERT INTO rate_limits (identifier, identifier_type) VALUES (?, 'email')
  `).bind(email).run();

  return true;
}
```

### Input Validation

```typescript
// Email validation
function validateEmailInput(email: string, allowedDomains: string[]): { valid: boolean; error?: string } {
  // Length check
  if (email.length > 254) {
    return { valid: false, error: 'Email terlalu panjang' };
  }

  // Format check
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Format email tidak valid' };
  }

  // Domain check
  const domain = email.split('@')[1];
  if (!allowedDomains.includes(domain)) {
    return { valid: false, error: 'Domain tidak terdaftar' };
  }

  return { valid: true };
}
```

---

## 📧 Email Parsing (NEW - From Momus Review)

### Library: postal-mime

```bash
npm install postal-mime
```

### Parser Implementation

```typescript
// workers/email-worker/parser.ts
import PostalMime from 'postal-mime';

interface ParsedEmail {
  from: string;
  to: string;
  subject: string;
  textBody: string;
  htmlBody: string;
  domain: string;
}

export async function parseEmail(rawEmail: ReadableStream): Promise<ParsedEmail> {
  const parser = new PostalMime();

  // Convert stream to ArrayBuffer
  const reader = rawEmail.getReader();
  const chunks: Uint8Array[] = [];

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
  }

  const emailBuffer = new Uint8Array(chunks.reduce((acc, chunk) => acc + chunk.length, 0));
  let offset = 0;
  for (const chunk of chunks) {
    emailBuffer.set(chunk, offset);
    offset += chunk.length;
  }

  const email = await parser.parse(emailBuffer);

  // Extract domain from recipient
  const toAddress = email.to?.[0]?.address || '';
  const domain = toAddress.split('@')[1] || '';

  return {
    from: email.from?.address || '',
    to: toAddress,
    subject: email.subject || '',
    textBody: email.text || '',
    htmlBody: email.html || '',
    domain: domain,
  };
}

// Helper: Strip HTML and get plain text
export function htmlToText(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Get body text (prefer plain text, fallback to stripped HTML)
export function getBodyText(parsed: ParsedEmail): string {
  if (parsed.textBody) {
    return parsed.textBody;
  }
  return htmlToText(parsed.htmlBody);
}
```

---

## 🔍 OTP Extraction (NEW - From Momus Review)

### Canva Email Patterns Research

Based on common Canva email formats:

| Email Type | Subject Pattern | OTP Location |
|------------|-----------------|--------------|
| Login OTP | "Your Canva verification code" | Body: "Your code is: XXXXXX" |
| Login OTP | "Canva login code" | Body: "XXXXXX" (standalone) |
| New Device | "New device login" | No OTP, just alert |

### OTP Extraction Logic

```typescript
// workers/email-worker/extractor.ts

interface OTPResult {
  found: boolean;
  code?: string;
  confidence: 'high' | 'medium' | 'low';
}

// Canva-specific patterns (high confidence)
const CANVA_OTP_PATTERNS = [
  /your\s+(?:verification\s+)?code\s+is[:\s]+(\d{4,8})/i,
  /verification\s+code[:\s]+(\d{4,8})/i,
  /enter\s+(?:this\s+)?code[:\s]+(\d{4,8})/i,
  /code[:\s]+(\d{6})\b/i,  // "Code: 123456"
];

// Generic OTP patterns (medium confidence)
const GENERIC_OTP_PATTERNS = [
  /\b(\d{6})\b(?![\d-])/,  // Standalone 6 digits, not part of phone/date
];

// Patterns to EXCLUDE (false positives)
const EXCLUDE_PATTERNS = [
  /\d{4}[-/]\d{2}[-/]\d{2}/,  // Dates: 2024-01-15
  /\d{2}[-/]\d{2}[-/]\d{4}/,  // Dates: 15/01/2024
  /\d{3}[-.\s]\d{3}[-.\s]\d{4}/,  // Phone numbers
  /\$[\d,]+\.?\d*/,  // Money amounts
  /order\s*#?\s*\d+/i,  // Order numbers
  /reference[:\s]*\d+/i,  // Reference numbers
  /id[:\s]*\d+/i,  // ID numbers
];

export function extractOTP(subject: string, body: string): OTPResult {
  const searchText = `${subject} ${body}`;

  // Check exclusion patterns first
  for (const pattern of EXCLUDE_PATTERNS) {
    // Remove excluded patterns from search text
    searchText.replace(pattern, '');
  }

  // Try Canva-specific patterns first (high confidence)
  for (const pattern of CANVA_OTP_PATTERNS) {
    const match = searchText.match(pattern);
    if (match && match[1]) {
      return { found: true, code: match[1], confidence: 'high' };
    }
  }

  // Try generic patterns (medium confidence)
  for (const pattern of GENERIC_OTP_PATTERNS) {
    const match = body.match(pattern);
    if (match && match[1]) {
      // Additional validation: check context around the number
      const index = body.indexOf(match[1]);
      const context = body.substring(Math.max(0, index - 50), index + 50);

      // Skip if looks like a date, phone, or ID
      if (EXCLUDE_PATTERNS.some(p => p.test(context))) {
        continue;
      }

      return { found: true, code: match[1], confidence: 'medium' };
    }
  }

  return { found: false };
}
```

---

## 📝 Email Filtering Rules (UPDATED - From Momus Review)

### ✅ ALLOWED (simpan ke database)

```typescript
// More specific patterns to avoid false positives
const ALLOWED_PATTERNS = [
  // OTP/Verification (specific phrases)
  /verification\s+code/i,
  /verify\s+your/i,
  /\botp\b/i,
  /login\s+code/i,
  /one[- ]time\s+(password|code|pin)/i,

  // Login notifications
  /new\s+(device|login|sign[- ]?in)/i,
  /sign[- ]?in\s+(attempt|detected|from)/i,
  /login\s+(attempt|detected|from|notification)/i,

  // Confirmation (but NOT email change confirmation)
  /confirm\s+your\s+(login|identity|account)/i,
];
```

### ❌ BLOCKED (jangan simpan)

```typescript
// Specific patterns for dangerous operations
const BLOCKED_PATTERNS = [
  // Password operations
  /reset\s+(your\s+)?password/i,
  /password\s+reset/i,
  /change\s+(your\s+)?password/i,
  /forgot\s+(your\s+)?password/i,
  /new\s+password/i,

  // Email change operations
  /change\s+(your\s+)?email/i,
  /update\s+(your\s+)?email/i,
  /new\s+email\s+address/i,
  /email\s+change/i,

  // Account recovery (dangerous!)
  /account\s+recovery/i,
  /recover\s+your\s+account/i,

  // Marketing
  /newsletter/i,
  /promo(tion)?/i,
  /special\s+offer/i,
  /unsubscribe/i,
  /marketing/i,
];
```

### Filter Logic (FIXED)

```typescript
// Note: "one-time password" should NOT be blocked even though it contains "password"
function shouldSaveEmail(subject: string, body: string): FilterResult {
  const searchText = `${subject} ${body}`;

  // IMPORTANT: Check allowed FIRST for specific OTP phrases
  // This ensures "one-time password" is not blocked
  const isOTPEmail = /one[- ]time\s+(password|code|pin)/i.test(searchText) ||
                     /verification\s+code/i.test(searchText) ||
                     /\botp\b/i.test(searchText);

  if (isOTPEmail) {
    return { save: true, type: 'otp' };
  }

  // Then check blocked patterns
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(subject)) {  // Only check subject for blocking
      return { save: false, reason: 'blocked' };
    }
  }

  // Then check other allowed patterns
  for (const pattern of ALLOWED_PATTERNS) {
    if (pattern.test(searchText)) {
      return { save: true, type: detectType(subject, body) };
    }
  }

  // Default: don't save unknown emails
  return { save: false, reason: 'unknown' };
}

function detectType(subject: string, body: string): 'otp' | 'login_alert' {
  const searchText = `${subject} ${body}`;

  if (/code|otp|verification/i.test(searchText)) {
    return 'otp';
  }
  return 'login_alert';
}
```

---

## ⚠️ Error Handling (NEW - From Momus Review)

### Error Types & Messages (Indonesian)

```typescript
const ERROR_MESSAGES = {
  RATE_LIMITED: {
    code: 429,
    id: 'Terlalu banyak permintaan. Coba lagi dalam 1 menit.',
    en: 'Too many requests. Try again in 1 minute.',
  },
  INVALID_EMAIL: {
    code: 400,
    id: 'Format email tidak valid.',
    en: 'Invalid email format.',
  },
  INVALID_DOMAIN: {
    code: 400,
    id: 'Domain email tidak terdaftar.',
    en: 'Email domain not registered.',
  },
  DATABASE_ERROR: {
    code: 500,
    id: 'Terjadi kesalahan. Silakan coba lagi.',
    en: 'An error occurred. Please try again.',
  },
  NOT_FOUND: {
    code: 404,
    id: 'Tidak ada OTP ditemukan.',
    en: 'No OTP found.',
  },
};
```

### Retry Logic for Workers

```typescript
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 100
): Promise<T> {
  let lastError: Error;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      // Don't retry on validation errors
      if (error instanceof ValidationError) {
        throw error;
      }

      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, delayMs * Math.pow(2, i)));
    }
  }

  throw lastError!;
}
```

### Logging Strategy

```typescript
// Simple logging for Cloudflare Workers
function log(level: 'info' | 'warn' | 'error', message: string, data?: object) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...data,
  };

  console[level](JSON.stringify(logEntry));
}

// Usage in email worker
export default {
  async email(message: EmailMessage, env: Env) {
    log('info', 'Email received', {
      from: message.from,
      to: message.to
    });

    try {
      // Process email...
      log('info', 'Email processed', { saved: true, type: 'otp' });
    } catch (error) {
      log('error', 'Email processing failed', {
        error: (error as Error).message
      });
    }
  }
};
```

---

## ⏰ Cron Cleanup (NEW - From Momus Review)

### Wrangler Configuration

```toml
# wrangler.toml
name = "mailtemp-api"

[triggers]
crons = ["*/10 * * * *"]  # Run every 10 minutes

[[d1_databases]]
binding = "DB"
database_name = "mailtemp-db"
database_id = "xxx"
```

### Cleanup Implementation

```typescript
// workers/api-worker/cleanup.ts

export async function cleanupOldEmails(db: D1Database): Promise<number> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  // Batch delete to avoid timeout (100 at a time)
  let totalDeleted = 0;
  let deleted = 0;

  do {
    const result = await db.prepare(`
      DELETE FROM emails
      WHERE id IN (
        SELECT id FROM emails
        WHERE created_at < ?
        LIMIT 100
      )
    `).bind(oneHourAgo).run();

    deleted = result.meta.changes || 0;
    totalDeleted += deleted;
  } while (deleted === 100); // Continue if we hit the limit

  // Also cleanup old rate limit entries
  await db.prepare(`
    DELETE FROM rate_limits
    WHERE window_start < ?
  `).bind(oneHourAgo).run();

  return totalDeleted;
}

// Cron handler
export default {
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    const deleted = await cleanupOldEmails(env.DB);
    console.log(`Cleanup completed: ${deleted} emails deleted`);
  },

  // Regular fetch handler for API...
  async fetch(request: Request, env: Env) {
    // ...API implementation
  }
};
```

---

## 🔊 Sound Notification (UPDATED - From Momus Review)

### Permission-Aware Implementation

```typescript
// src/scripts/polling.js

class OTPNotifier {
  private audioContext: AudioContext | null = null;
  private soundEnabled: boolean = false;
  private notificationSound: AudioBuffer | null = null;

  constructor() {
    // Don't create AudioContext until user interaction
  }

  // Must be called on user interaction (click)
  async enableSound(): Promise<boolean> {
    try {
      // Create AudioContext on user gesture
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

      // Load notification sound
      const response = await fetch('/sounds/notification.mp3');
      const arrayBuffer = await response.arrayBuffer();
      this.notificationSound = await this.audioContext.decodeAudioData(arrayBuffer);

      this.soundEnabled = true;
      return true;
    } catch (error) {
      console.warn('Could not enable sound notifications:', error);
      this.soundEnabled = false;
      return false;
    }
  }

  async playNotification(): Promise<void> {
    if (!this.soundEnabled || !this.audioContext || !this.notificationSound) {
      // Fallback: visual notification only
      this.showVisualNotification();
      return;
    }

    try {
      // Resume if suspended (browser policy)
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      const source = this.audioContext.createBufferSource();
      source.buffer = this.notificationSound;
      source.connect(this.audioContext.destination);
      source.start(0);
    } catch (error) {
      console.warn('Could not play notification sound:', error);
      this.showVisualNotification();
    }
  }

  private showVisualNotification(): void {
    // Flash the page title or show a visual indicator
    const originalTitle = document.title;
    document.title = '🔔 OTP Baru!';
    setTimeout(() => {
      document.title = originalTitle;
    }, 3000);
  }

  isSoundEnabled(): boolean {
    return this.soundEnabled;
  }
}

// Usage in UI
const notifier = new OTPNotifier();

// Button to enable sound (must be user-initiated)
document.getElementById('enableSound')?.addEventListener('click', async () => {
  const enabled = await notifier.enableSound();
  if (enabled) {
    showToast('Notifikasi suara diaktifkan');
  } else {
    showToast('Tidak bisa mengaktifkan suara');
  }
});
```

---

## 📊 Smart Polling (UPDATED - From Momus Review)

### Visibility-Aware Polling with Backoff

```typescript
// src/scripts/polling.js

class SmartPoller {
  private intervalId: number | null = null;
  private baseInterval: number = 5000;  // 5 seconds
  private currentInterval: number = 5000;
  private maxInterval: number = 30000;  // 30 seconds max
  private noNewEmailsCount: number = 0;
  private lastEmailId: string | null = null;

  constructor(private email: string, private onNewEmail: (email: any) => void) {}

  start(): void {
    this.poll(); // Immediate first poll
    this.scheduleNext();

    // Pause when tab is hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
      } else {
        this.resume();
      }
    });
  }

  private scheduleNext(): void {
    this.intervalId = window.setTimeout(() => {
      this.poll();
      this.scheduleNext();
    }, this.currentInterval);
  }

  private async poll(): Promise<void> {
    try {
      const response = await fetch(`/api/emails?email=${encodeURIComponent(this.email)}`);

      if (!response.ok) {
        if (response.status === 429) {
          // Rate limited - back off significantly
          this.currentInterval = Math.min(this.currentInterval * 2, 60000);
          return;
        }
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.emails && data.emails.length > 0) {
        const latestId = data.emails[0].id;

        if (this.lastEmailId && latestId !== this.lastEmailId) {
          // New email arrived!
          this.onNewEmail(data.emails[0]);
          this.noNewEmailsCount = 0;
          this.currentInterval = this.baseInterval; // Reset to fast polling
        }

        this.lastEmailId = latestId;
      } else {
        // No emails - slowly back off
        this.noNewEmailsCount++;
        if (this.noNewEmailsCount > 24) { // 2 minutes of no emails
          this.currentInterval = Math.min(this.currentInterval * 1.5, this.maxInterval);
        }
      }
    } catch (error) {
      console.error('Polling error:', error);
      // Back off on errors
      this.currentInterval = Math.min(this.currentInterval * 2, this.maxInterval);
    }
  }

  private pause(): void {
    if (this.intervalId) {
      clearTimeout(this.intervalId);
      this.intervalId = null;
    }
  }

  private resume(): void {
    if (!this.intervalId) {
      this.poll(); // Immediate poll on resume
      this.scheduleNext();
    }
  }

  stop(): void {
    this.pause();
  }
}
```

---

## 💾 LocalStorage (UPDATED - From Momus Review)

### Opt-in with Session Alternative

```typescript
// src/scripts/storage.js

class EmailStorage {
  private readonly STORAGE_KEY = 'mailtemp_last_email';
  private readonly REMEMBER_KEY = 'mailtemp_remember';

  saveEmail(email: string, remember: boolean): void {
    if (remember) {
      localStorage.setItem(this.STORAGE_KEY, email);
      localStorage.setItem(this.REMEMBER_KEY, 'true');
    } else {
      // Use session storage (cleared on browser close)
      sessionStorage.setItem(this.STORAGE_KEY, email);
      localStorage.removeItem(this.STORAGE_KEY);
      localStorage.removeItem(this.REMEMBER_KEY);
    }
  }

  getEmail(): string | null {
    // Check localStorage first, then sessionStorage
    return localStorage.getItem(this.STORAGE_KEY) ||
           sessionStorage.getItem(this.STORAGE_KEY);
  }

  isRememberEnabled(): boolean {
    return localStorage.getItem(this.REMEMBER_KEY) === 'true';
  }

  clear(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(this.REMEMBER_KEY);
    sessionStorage.removeItem(this.STORAGE_KEY);
  }
}
```

---

## 🔧 Implementation Tasks (UPDATED)

### Phase 1: Project Setup (30 menit)
- [ ] **1.1** Initialize Astro.js project dengan Tailwind CSS
- [ ] **1.2** Setup wrangler.toml untuk Cloudflare (termasuk cron triggers)
- [ ] **1.3** Create D1 database dan run schema (termasuk rate_limits table)
- [ ] **1.4** Setup project structure
- [ ] **1.5** Install postal-mime untuk email parsing

### Phase 2: Email Worker (1.5 jam) ⬆️
- [ ] **2.1** Create email worker untuk receive email
- [ ] **2.2** Implement MIME parsing dengan postal-mime
- [ ] **2.3** Implement OTP extraction dengan Canva-specific patterns
- [ ] **2.4** Implement email filtering (fixed logic - OTP first, then block)
- [ ] **2.5** Add error handling dan logging
- [ ] **2.6** Save filtered email ke D1
- [ ] **2.7** Deploy email worker

### Phase 3: API Worker (1 jam) ⬆️
- [ ] **3.1** Create API worker dengan endpoints:
  - `GET /api/emails?email=xxx` - Get emails dengan validation
  - `GET /api/domains` - Get active domains
  - `GET /api/health` - Health check
- [ ] **3.2** Implement rate limiting (per-IP dan per-email)
- [ ] **3.3** Implement input validation
- [ ] **3.4** Implement CORS untuk frontend
- [ ] **3.5** Implement cron handler untuk cleanup
- [ ] **3.6** Add error handling dengan Indonesian messages
- [ ] **3.7** Deploy API worker

### Phase 4: Frontend - UI (1.5 jam)
- [ ] **4.1** Create base Layout dengan Apple-inspired styling
- [ ] **4.2** Create EmailInput component:
  - Input email dengan validasi
  - Dropdown pilih domain (fetch dari /api/domains)
  - Checkbox "Ingat email saya" (opt-in)
  - Button "Cek OTP"
- [ ] **4.3** Create OTPCard component:
  - Tampilkan OTP code besar
  - Copy button dengan feedback
  - Timestamp "baru saja" / "5 menit lalu"
  - Type indicator (OTP/Login Alert)
- [ ] **4.4** Create EmptyState component
- [ ] **4.5** Create Error states dengan Indonesian messages
- [ ] **4.6** Implement responsive design
- [ ] **4.7** Add basic accessibility (ARIA labels, keyboard nav)

### Phase 5: Frontend - Functionality (1.5 jam) ⬆️
- [ ] **5.1** Implement smart polling (visibility-aware, backoff)
- [ ] **5.2** Implement copy OTP ke clipboard
- [ ] **5.3** Implement sound notification (permission-aware dengan fallback)
- [ ] **5.4** Implement loading states
- [ ] **5.5** Implement opt-in localStorage dengan session fallback
- [ ] **5.6** Implement error handling UI
- [ ] **5.7** Add "Hapus" button untuk clear saved email

### Phase 6: Cloudflare Setup (30 menit)
- [ ] **6.1** Setup Email Routing untuk yejufav.tech
- [ ] **6.2** Connect email routing ke email worker
- [ ] **6.3** Deploy Astro ke Cloudflare Pages
- [ ] **6.4** Setup custom domain niqxonstore.tech
- [ ] **6.5** Verify cron trigger is working

### Phase 7: Testing & Polish (45 menit) ⬆️
- [ ] **7.1** Test end-to-end: send email → muncul di web
- [ ] **7.2** Test filtering:
  - ✅ "Your verification code" → saved
  - ✅ "One-time password" → saved (not blocked!)
  - ❌ "Reset your password" → blocked
  - ❌ "Change your email" → blocked
- [ ] **7.3** Test rate limiting (spam API → get 429)
- [ ] **7.4** Test multi-domain ready
- [ ] **7.5** Test sound notification on different browsers
- [ ] **7.6** Test on mobile devices
- [ ] **7.7** Polish UI animations dan transitions

---

## 🎨 UI Design Specs

### Color Palette (Apple-inspired)
```css
:root {
  --bg-primary: #FFFFFF;
  --bg-secondary: #F5F5F7;
  --text-primary: #1D1D1F;
  --text-secondary: #86868B;
  --accent: #0071E3;
  --accent-hover: #0077ED;
  --success: #34C759;
  --error: #FF3B30;
  --warning: #FF9500;
  --border: #D2D2D7;
}
```

### Typography
- Font: SF Pro Display / Inter (fallback)
- Heading: 600 weight
- Body: 400 weight

### Components
- Rounded corners: 12px (cards), 8px (buttons), 10px (inputs)
- Shadows: subtle, layered
- Transitions: 200ms ease

---

## 🚀 Deployment Checklist

### Cloudflare Dashboard Setup
1. [ ] Add domain yejufav.tech ke Cloudflare
2. [ ] Enable Email Routing
3. [ ] Create catch-all rule → forward ke email worker
4. [ ] Add domain niqxonstore.tech ke Cloudflare
5. [ ] Create D1 database "mailtemp-db"
6. [ ] Deploy workers
7. [ ] Verify cron trigger active
8. [ ] Deploy Pages

### DNS Records
```
# yejufav.tech (Email)
MX    @    route1.mx.cloudflare.net    10
MX    @    route2.mx.cloudflare.net    20
TXT   @    v=spf1 include:_spf.mx.cloudflare.net ~all

# niqxonstore.tech (Web) - auto by Cloudflare Pages
CNAME @    [auto-generated].pages.dev
```

---

## 📋 Cara Tambah Domain Baru (Future)

1. **Cloudflare Dashboard**:
   - Add domain ke Cloudflare
   - Enable Email Routing
   - Create catch-all → forward ke email worker yang sama

2. **Database**:
   ```sql
   INSERT INTO domains (domain) VALUES ('newdomain.tech');
   ```

3. **Done!** Email sudah bisa diterima dan ditampilkan

---

## ⏱️ Estimated Timeline (UPDATED)

| Phase | Duration | Description |
|-------|----------|-------------|
| Phase 1 | 30 min | Project Setup |
| Phase 2 | 1.5 hour | Email Worker (dengan parsing & extraction) |
| Phase 3 | 1 hour | API Worker (dengan rate limiting) |
| Phase 4 | 1.5 hour | Frontend UI |
| Phase 5 | 1.5 hour | Frontend Functionality |
| Phase 6 | 30 min | Cloudflare Setup |
| Phase 7 | 45 min | Testing & Polish |
| Buffer | 1 hour | Unexpected issues |
| **Total** | **~8 hours** | |

---

## ✅ Success Criteria

1. Customer bisa input email → lihat OTP dalam < 10 detik
2. Email "one-time password" SAVED (not blocked)
3. Email "reset password" BLOCKED
4. Email "change email" BLOCKED
5. Copy OTP button works
6. Sound notification works (with user permission)
7. Rate limiting prevents abuse (429 on spam)
8. Clean, Apple-inspired UI
9. Multi-domain ready
10. Auto-cleanup email > 1 jam via cron
11. Works on mobile browsers

---

## 🔍 Local Development (NEW)

### Testing Email Worker Locally

```bash
# Use wrangler to test email worker
wrangler dev --local

# Send test email using curl (simulate)
curl -X POST http://localhost:8787/test-email \
  -H "Content-Type: application/json" \
  -d '{"from":"no-reply@canva.com","to":"test@yejufav.tech","subject":"Your verification code","body":"Your code is: 123456"}'
```

### Environment Variables

```toml
# wrangler.toml
[vars]
ENVIRONMENT = "development"

# For production, set in Cloudflare dashboard:
# - No secrets needed for this project
```

---

**Status**: ✅ APPROVED - Ready for Implementation

**Changes from Momus Review**:
- ✅ Added rate limiting (per-IP and per-email)
- ✅ Specified postal-mime for email parsing
- ✅ Detailed OTP extraction with Canva-specific patterns
- ✅ Fixed filter logic (OTP first, then block)
- ✅ Added error handling with Indonesian messages
- ✅ Added cron triggers for cleanup
- ✅ Permission-aware sound notifications
- ✅ Smart polling with visibility API and backoff
- ✅ Opt-in localStorage with session fallback
- ✅ Added /api/domains endpoint
- ✅ Added local development instructions
- ✅ Updated timeline with buffer (+2 hours)
