/**
 * Nixon Store - Email Worker
 * Receives emails via Cloudflare Email Routing, parses, filters, and stores OTPs
 */

import PostalMime from 'postal-mime';

interface Env {
  DB: D1Database;
}

interface EmailMessage {
  from: string;
  to: string;
  headers: Headers;
  raw: ReadableStream;
  rawSize: number;
  setReject(reason: string): void;
  forward(to: string): Promise<void>;
}

// ========== FILTER PATTERNS ==========

// OTP/Verification patterns (HIGH PRIORITY - check first)
const OTP_PATTERNS = [
  /one[- ]time\s+(password|code|pin)/i,
  /verification\s+code/i,
  /\botp\b/i,
  /login\s+code/i,
  /your\s+code\s+is/i,
];

// Allowed patterns (save to database)
const ALLOWED_PATTERNS = [
  /verification\s+code/i,
  /verify\s+your/i,
  /\botp\b/i,
  /login\s+code/i,
  /one[- ]time\s+(password|code|pin)/i,
  /new\s+(device|login|sign[- ]?in)/i,
  /sign[- ]?in\s+(attempt|detected|from)/i,
  /login\s+(attempt|detected|from|notification)/i,
  /confirm\s+your\s+(login|identity|account)/i,
];

// Blocked patterns (do NOT save)
const BLOCKED_PATTERNS = [
  /reset\s+(your\s+)?password/i,
  /password\s+reset/i,
  /change\s+(your\s+)?password/i,
  /forgot\s+(your\s+)?password/i,
  /new\s+password/i,
  /change\s+(your\s+)?email/i,
  /update\s+(your\s+)?email/i,
  /new\s+email\s+address/i,
  /email\s+change/i,
  /account\s+recovery/i,
  /recover\s+your\s+account/i,
  /newsletter/i,
  /promo(tion)?/i,
  /special\s+offer/i,
  /unsubscribe/i,
  /marketing/i,
];

// ========== OTP EXTRACTION ==========

const CANVA_OTP_PATTERNS = [
  /your\s+(?:verification\s+)?code\s+is[:\s]+(\d{4,8})/i,
  /verification\s+code[:\s]+(\d{4,8})/i,
  /enter\s+(?:this\s+)?code[:\s]+(\d{4,8})/i,
  /code[:\s]+(\d{6})\b/i,
  /\b(\d{6})\b/,
];

function extractOTP(text: string): string | null {
  for (const pattern of CANVA_OTP_PATTERNS) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

// ========== EMAIL FILTERING ==========

interface FilterResult {
  save: boolean;
  type?: 'otp' | 'login_alert';
  reason?: string;
}

function shouldSaveEmail(subject: string, body: string): FilterResult {
  const searchText = `${subject} ${body}`;

  // Check OTP patterns FIRST (highest priority)
  const isOTPEmail = OTP_PATTERNS.some(p => p.test(searchText));
  if (isOTPEmail) {
    return { save: true, type: 'otp' };
  }

  // Then check blocked patterns (only in subject for safety)
  const isBlocked = BLOCKED_PATTERNS.some(p => p.test(subject));
  if (isBlocked) {
    return { save: false, reason: 'blocked' };
  }

  // Then check other allowed patterns
  const isAllowed = ALLOWED_PATTERNS.some(p => p.test(searchText));
  if (isAllowed) {
    const type = /code|otp|verification/i.test(searchText) ? 'otp' : 'login_alert';
    return { save: true, type };
  }

  return { save: false, reason: 'unknown' };
}

// ========== HTML TO TEXT ==========

function htmlToText(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ========== LOGGING ==========

function log(level: 'info' | 'warn' | 'error', message: string, data?: object) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...data,
  };
  console[level](JSON.stringify(logEntry));
}

// ========== MAIN HANDLER ==========

export default {
  async email(message: EmailMessage, env: Env): Promise<void> {
    log('info', 'Email received', { from: message.from, to: message.to });

    try {
      // Parse email using postal-mime
      const parser = new PostalMime();
      const reader = message.raw.getReader();
      const chunks: Uint8Array[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) chunks.push(value);
      }

      const emailBuffer = new Uint8Array(
        chunks.reduce((acc, chunk) => acc + chunk.length, 0)
      );
      let offset = 0;
      for (const chunk of chunks) {
        emailBuffer.set(chunk, offset);
        offset += chunk.length;
      }

      const parsed = await parser.parse(emailBuffer);

      const from = parsed.from?.address || message.from;
      const to = parsed.to?.[0]?.address || message.to;
      const subject = parsed.subject || '';
      const textBody = parsed.text || '';
      const htmlBody = parsed.html || '';
      const body = textBody || htmlToText(htmlBody);
      const domain = to.split('@')[1] || '';

      log('info', 'Email parsed', { from, to, subject: subject.substring(0, 50) });

      // Check if we should save this email
      const filterResult = shouldSaveEmail(subject, body);

      if (!filterResult.save) {
        log('info', 'Email filtered out', { reason: filterResult.reason, subject });
        return;
      }

      // Extract OTP code
      const otpCode = extractOTP(`${subject} ${body}`);

      // Save to database
      const bodyPreview = body.substring(0, 500);

      await env.DB.prepare(`
        INSERT INTO emails (to_email, from_email, subject, body_preview, otp_code, email_type, domain)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
        to,
        from,
        subject,
        bodyPreview,
        otpCode,
        filterResult.type,
        domain
      ).run();

      log('info', 'Email saved', {
        to,
        type: filterResult.type,
        hasOTP: !!otpCode,
        otp: otpCode ? `${otpCode.substring(0, 2)}****` : null
      });

    } catch (error) {
      log('error', 'Email processing failed', {
        error: (error as Error).message,
        from: message.from,
        to: message.to
      });
    }
  }
};
