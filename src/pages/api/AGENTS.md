<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-01-18 | Updated: 2026-01-18 -->

# api

## Purpose
Server-side API endpoints that run on Cloudflare Workers. These provide the backend functionality for the Nixon Mail application.

## Key Files

| File | Description |
|------|-------------|
| `emails.ts` | GET /api/emails - Fetch OTP emails for a given email address |
| `domains.ts` | GET /api/domains - Get list of available email domains |
| `health.ts` | GET /api/health - Health check endpoint |

## For AI Agents

### Working In This Directory
- All files must have `export const prerender = false`
- Use `APIRoute` type from Astro
- Return JSON responses with proper Content-Type
- Include CORS headers for cross-origin requests

### API Response Format
```typescript
// Success
{ emails: [...], count: number }
{ domains: [...] }
{ status: 'ok', timestamp: string }

// Error
{ error: 'Error message' }
```

### Testing Requirements
- All endpoints should return valid JSON
- Error responses should have appropriate HTTP status codes
- CORS headers must be present

### Common Patterns
```typescript
import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  return new Response(JSON.stringify({ data }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
};
```

## Dependencies

### Internal
- Currently uses mock data for development
- In production, connects to Cloudflare D1 database

### External
- Astro API Route types
