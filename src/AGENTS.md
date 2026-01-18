<!-- Parent: ../AGENTS.md -->
# src/

## Purpose

Frontend source code untuk Nixon Store OTP Viewer. Berisi Astro components, pages, scripts, dan styles.

## Key Files

Tidak ada file langsung di direktori ini - semua diorganisir dalam subdirectories.

## Subdirectories

- `components/` - Reusable Astro components - see [components/AGENTS.md](components/AGENTS.md)
- `layouts/` - Page layouts - see [layouts/AGENTS.md](layouts/AGENTS.md)
- `pages/` - Astro pages (routing) - see [pages/AGENTS.md](pages/AGENTS.md)
- `scripts/` - Client-side JavaScript - see [scripts/AGENTS.md](scripts/AGENTS.md)
- `styles/` - Global CSS dan Tailwind config - see [styles/AGENTS.md](styles/AGENTS.md)

## For AI Agents

### Component Architecture

```
Layout.astro (base layout)
└── index.astro (main page)
    ├── EmailInput.astro (form)
    ├── EmptyState.astro (initial view)
    ├── LoadingState.astro (loading spinner)
    ├── ErrorState.astro (error display)
    └── OTPCard.astro (OTP display + templates)
```

### Working Guidelines

- Semua komponen menggunakan Astro syntax (`.astro` files)
- Tidak ada React/Vue/Svelte - pure Astro + vanilla JS
- Client-side interactivity via `<script>` tags atau `src/scripts/`
- Styles menggunakan Tailwind utility classes
- UI text dalam Bahasa Indonesia

### Important Notes

- `polling.js` handles semua client-side logic (form, polling, sound, copy)
- Templates untuk dynamic content ada di `OTPCard.astro` (`<template>` tags)
- Global styles di `styles/global.css` - hindari scoped `<style>` dengan `@apply`
