<!-- Parent: ../AGENTS.md -->
# src/styles/

## Purpose

Global CSS dan Tailwind configuration.

## Key Files

- `global.css` - Main stylesheet dengan:
  - Tailwind import
  - CSS custom properties (design tokens)
  - Custom utility classes
  - Animations
  - Component-specific styles

## For AI Agents

### Tailwind v4 Setup

```css
@import "tailwindcss";
```

Tailwind v4 menggunakan `@import` instead of `@tailwind` directives.

### Design Tokens

```css
:root {
  --bg-primary: #FFFFFF;
  --bg-secondary: #F5F5F7;
  --text-primary: #1D1D1F;
  --text-secondary: #86868B;
  --accent: #0071E3;
  --success: #34C759;
  --error: #FF3B30;
  --border: #D2D2D7;
}
```

### Custom Utility Classes

- `.btn-primary` - Primary button styling
- `.btn-secondary` - Secondary button styling
- `.input-field` - Input field styling
- `.card` - Card container
- `.card-hover` - Card with hover effect
- `.otp-code` - Large OTP code display
- `.toast` - Toast notification

### Animations

- `.animate-fade-in` - Fade in with slide up
- `.animate-pulse-soft` - Soft opacity pulse
- `.animate-spin-slow` - Slow rotation (loading)

### Important Notes

- JANGAN gunakan `@apply` dalam scoped `<style>` tags (Tailwind v4 limitation)
- Taruh semua custom styles di file ini
- Component-specific styles (e.g., `.otp-type-badge.otp`) juga di sini
