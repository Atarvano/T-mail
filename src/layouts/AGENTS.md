<!-- Parent: ../AGENTS.md -->
# src/layouts/

## Purpose

Base layouts untuk halaman Astro.

## Key Files

- `Layout.astro` - Main layout dengan header, footer, dan slot untuk content

## For AI Agents

### Layout Structure

```html
<!DOCTYPE html>
<html lang="id">
  <head><!-- meta, fonts, title --></head>
  <body>
    <header><!-- Nixon Store branding --></header>
    <main><slot /></main>
    <footer><!-- copyright --></footer>
  </body>
</html>
```

### Props

```typescript
interface Props {
  title?: string;  // Default: 'Nixon Store - OTP Viewer'
}
```

### Includes

- Google Fonts (Inter)
- Global CSS import
- Favicon reference

### Styling

- Apple-inspired design
- Sticky header dengan backdrop blur
- Responsive container (max-w-2xl)
