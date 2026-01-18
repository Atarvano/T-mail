<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-01-18 | Updated: 2026-01-18 -->

# src

## Purpose

Frontend source code for Nixon Mail. Contains Astro components, pages, API routes, scripts, and styles.

## Key Files

None directly in this directory - organized in subdirectories.

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `components/` | Reusable Astro components (see `components/AGENTS.md`) |
| `layouts/` | Page layouts (see `layouts/AGENTS.md`) |
| `pages/` | Astro pages and API routes (see `pages/AGENTS.md`) |
| `scripts/` | Client-side JavaScript (see `scripts/AGENTS.md`) |
| `styles/` | Global CSS and Tailwind config (see `styles/AGENTS.md`) |

## For AI Agents

### Component Architecture

```
Layout.astro (base layout - Nixon Mail branding)
└── index.astro (main page with hero)
    ├── EmailInput.astro (dashed box form)
    ├── EmptyState.astro (initial view)
    ├── LoadingState.astro (loading spinner)
    ├── ErrorState.astro (error display)
    └── OTPCard.astro (OTP display + templates)
```

### Working Guidelines

- All components use Astro syntax (`.astro` files)
- No React/Vue/Svelte - pure Astro + vanilla JS
- Client-side interactivity via `<script>` tags or `src/scripts/`
- Styles use Tailwind utility classes
- UI text in English
- **Responsive**: Always use `sm:` breakpoints for mobile-first design

### Important Notes

- `polling.js` handles all client-side logic
- Templates for dynamic content in `OTPCard.astro` (`<template>` tags)
- Global styles in `styles/global.css`
- API routes in `pages/api/` directory (emails.ts, domains.ts, health.ts)
