<!-- Parent: ../AGENTS.md -->
# src/pages/

## Purpose

Astro pages yang define routing. Setiap file menjadi route.

## Key Files

- `index.astro` - Homepage (`/`) - main OTP viewer interface

## For AI Agents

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

### Adding New Pages

Buat file `.astro` baru di direktori ini:
- `about.astro` → `/about`
- `help.astro` → `/help`

### API Routes

Untuk API routes, gunakan Cloudflare Workers di `workers/` instead of Astro API routes (karena static output mode).
