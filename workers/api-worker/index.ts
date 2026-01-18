/**
 * Nixon Store - API Worker
 * Provides API endpoints for OTP retrieval with rate limiting
 */

interface Env {
  DB: D1Database;
}

// ========== TYPES ==========

interface Email {
  id: number;
  to_email: string;
  from_email: string;
  subject: string;
  body_preview: string;
  otp_code: string | null;
  email_type: string;
  domain: string;
  created_at: string;
}

interface Domain {
  id: number;
  domain: string;
  active: number;
}

// ========== RATE LIMITING ==========

const RATE_LIMITS = {
  perIP: { maxRequests: 60, windowSeconds: 60 },
  perEmail: { maxRequests: 20, windowSeconds: 60 },
};

async function checkRateLimit(db: D1Database, ip: string, email: string): Promise<boolean> {
  const windowStart = new Date(Date.now() - 60000).toISOString();

  // Check IP rate limit
  const ipResult = await db.prepare(`
    SELECT COUNT(*) as count FROM rate_limits
    WHERE identifier = ? AND identifier_type = 'ip' AND window_start > ?
  `).bind(ip, windowStart).first<{ count: number }>();

  if (ipResult && ipResult.count >= RATE_LIMITS.perIP.maxRequests) {
    return false;
  }

  // Check email rate limit
  const emailResult = await db.prepare(`
    SELECT COUNT(*) as count FROM rate_limits
    WHERE identifier = ? AND identifier_type = 'email' AND window_start > ?
  `).bind(email, windowStart).first<{ count: number }>();

  if (emailResult && emailResult.count >= RATE_LIMITS.perEmail.maxRequests) {
    return false;
  }

  // Record this request
  await db.batch([
    db.prepare(`INSERT INTO rate_limits (identifier, identifier_type) VALUES (?, 'ip')`).bind(ip),
    db.prepare(`INSERT INTO rate_limits (identifier, identifier_type) VALUES (?, 'email')`).bind(email),
  ]);

  return true;
}

// ========== INPUT VALIDATION ==========

interface ValidationResult {
  valid: boolean;
  error?: string;
}

async function validateEmail(email: string, db: D1Database): Promise<ValidationResult> {
  if (!email || email.length > 254) {
    return { valid: false, error: 'Email tidak valid' };
  }

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Format email tidak valid' };
  }

  const domain = email.split('@')[1];
  const domainResult = await db.prepare(`
    SELECT id FROM domains WHERE domain = ? AND active = 1
  `).bind(domain).first();

  if (!domainResult) {
    return { valid: false, error: 'Domain email tidak terdaftar' };
  }

  return { valid: true };
}

// ========== CLEANUP ==========

async function cleanupOldData(db: D1Database): Promise<number> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  let totalDeleted = 0;
  let deleted = 0;

  // Batch delete emails
  do {
    const result = await db.prepare(`
      DELETE FROM emails WHERE id IN (
        SELECT id FROM emails WHERE created_at < ? LIMIT 100
      )
    `).bind(oneHourAgo).run();

    deleted = result.meta.changes || 0;
    totalDeleted += deleted;
  } while (deleted === 100);

  // Cleanup rate limits
  await db.prepare(`DELETE FROM rate_limits WHERE window_start < ?`).bind(oneHourAgo).run();

  return totalDeleted;
}

// ========== CORS ==========

function corsHeaders(): HeadersInit {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function jsonResponse(data: object, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(),
    },
  });
}

function errorResponse(message: string, status = 400): Response {
  return jsonResponse({ error: message }, status);
}

// ========== ROUTE HANDLERS ==========

async function handleGetEmails(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const email = url.searchParams.get('email');

  if (!email) {
    return errorResponse('Parameter email diperlukan', 400);
  }

  // Validate email
  const validation = await validateEmail(email, env.DB);
  if (!validation.valid) {
    return errorResponse(validation.error!, 400);
  }

  // Check rate limit
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const allowed = await checkRateLimit(env.DB, ip, email);
  if (!allowed) {
    return errorResponse('Terlalu banyak permintaan. Coba lagi dalam 1 menit.', 429);
  }

  // Get emails
  const result = await env.DB.prepare(`
    SELECT id, to_email, from_email, subject, body_preview, otp_code, email_type, created_at
    FROM emails
    WHERE to_email = ?
    ORDER BY created_at DESC
    LIMIT 10
  `).bind(email).all<Email>();

  return jsonResponse({
    emails: result.results || [],
    count: result.results?.length || 0,
  });
}

async function handleGetDomains(env: Env): Promise<Response> {
  const result = await env.DB.prepare(`
    SELECT domain FROM domains WHERE active = 1 ORDER BY domain
  `).all<Domain>();

  return jsonResponse({
    domains: result.results?.map(d => d.domain) || [],
  });
}

async function handleHealth(): Promise<Response> {
  return jsonResponse({ status: 'ok', timestamp: new Date().toISOString() });
}

// ========== MAIN HANDLER ==========

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders() });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      // API Routes
      if (path === '/api/emails' && request.method === 'GET') {
        return handleGetEmails(request, env);
      }

      if (path === '/api/domains' && request.method === 'GET') {
        return handleGetDomains(env);
      }

      if (path === '/api/health' && request.method === 'GET') {
        return handleHealth();
      }

      // 404 for unknown routes
      return errorResponse('Not found', 404);

    } catch (error) {
      console.error('API Error:', error);
      return errorResponse('Terjadi kesalahan. Silakan coba lagi.', 500);
    }
  },

  // Cron handler for cleanup
  async scheduled(event: ScheduledEvent, env: Env): Promise<void> {
    console.log('Cleanup cron triggered');
    const deleted = await cleanupOldData(env.DB);
    console.log(`Cleanup completed: ${deleted} emails deleted`);
  },
};
