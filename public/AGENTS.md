<!-- Parent: ../AGENTS.md -->
# public/

**Updated:** 2026-01-18

## Purpose

Static assets served directly without processing. Includes favicon and notification sounds.

## Key Files

- `favicon.svg` - Site favicon (blue gradient email icon)
- `.assetsignore` - Asset ignore configuration

## Subdirectories

- `sounds/` - Audio files for notifications - see [sounds/AGENTS.md](sounds/AGENTS.md)

## For AI Agents

### Asset Handling

- Files in `public/` are available at root URL (e.g., `/favicon.svg`)
- Not processed by Vite/Astro
- For images that need optimization, put in `src/assets/` instead

### Adding New Assets

Simply drop files into this directory. They will automatically be available in production.
