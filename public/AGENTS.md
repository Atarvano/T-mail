<!-- Parent: ../AGENTS.md -->
# public/

## Purpose

Static assets yang di-serve langsung tanpa processing. Termasuk favicon dan notification sounds.

## Key Files

- `favicon.svg` - Site favicon (blue gradient email icon)

## Subdirectories

- `sounds/` - Audio files untuk notifications - see [sounds/AGENTS.md](sounds/AGENTS.md)

## For AI Agents

### Asset Handling

- Files di `public/` tersedia di root URL (e.g., `/favicon.svg`)
- Tidak di-process oleh Vite/Astro
- Untuk images yang perlu optimization, taruh di `src/assets/` instead

### Adding New Assets

Cukup drop file ke direktori ini. Akan otomatis tersedia di production.
