<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-01-18 | Updated: 2026-01-18 -->

# pages

## Purpose

Astro pages and API routes. Each file becomes a route in the application.

## Key Files

| File | Description |
|------|-------------|
| `index.astro` | Main homepage with hero section, email input, space illustration |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `api/` | Server-side API endpoints (emails.ts, domains.ts, health.ts) |

## For AI Agents

### URL Mapping

| File | Route |
|------|-------|
| `index.astro` | `/` |
| `api/emails.ts` | `/api/emails` |
| `api/domains.ts` | `/api/domains` |
| `api/health.ts` | `/api/health` |

### Page Structure

```astro
---
import Layout from '../layouts/Layout.astro';
import { components... }
---

<Layout title="...">
  <!-- page content -->
</Layout>

<script src="../scripts/polling.js"></script>
```

### Hero Section Features

- "Free Temporary Email." title
- Feature badges (Valid for 1 hour, Free, Secure)
- Space mailbox illustration (desktop only)
- EmailInput component with dashed border

### Adding New Pages

Create new `.astro` file:
- `about.astro` → `/about`
- `help.astro` → `/help`

### API Routes

Use `.ts` files in `api/` directory with `prerender = false`:
```typescript
export const prerender = false;
export const GET: APIRoute = async ({ request }) => { ... }
```
