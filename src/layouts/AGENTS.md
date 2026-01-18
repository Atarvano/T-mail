<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-01-18 | Updated: 2026-01-18 -->

# layouts

## Purpose

Base layouts for Astro pages.

## Key Files

| File | Description |
|------|-------------|
| `Layout.astro` | Main layout with header, footer, and slot for content |

## For AI Agents

### Layout Structure

```html
<!DOCTYPE html>
<html lang="id">
  <head><!-- meta, fonts, title --></head>
  <body>
    <header><!-- Nixon Mail branding --></header>
    <main><slot /></main>
    <footer><!-- System Active status + copyright --></footer>
  </body>
</html>
```

### Props

```typescript
interface Props {
  title?: string;  // Default: 'Nixon Mail - Free Temporary Email'
}
```

### Includes

- Google Fonts (Inter: 400, 500, 600, 700, 800 weights)
- Global CSS import (`../styles/global.css`)
- Favicon reference (`/favicon.svg`)
- Meta tags (viewport, description, theme-color)

### Styling

- Apple-inspired design with glass morphism
- Sticky header with backdrop blur (`.glass` class)
- Responsive container (max-w-6xl)
- Footer with system status indicator (green dot)
- Mobile-first responsive design (sm: breakpoints)

### Important Notes

- Language set to "id" (Indonesian) in html tag
- Header centers "Nixon Mail" branding only
- Footer shows "System Active" status with animated dot
- All spacing uses responsive classes (text-xs sm:text-sm, py-3 sm:py-4, etc.)
