<!-- Parent: ../AGENTS.md -->
# src/components/

## Purpose

Reusable Astro components untuk UI Nixon Store OTP Viewer.

## Key Files

- `EmailInput.astro` - Form input email dengan domain selector, remember checkbox, dan sound toggle
- `OTPCard.astro` - Display OTP cards dengan template untuk dynamic rendering
- `EmptyState.astro` - Initial state sebelum user input email
- `LoadingState.astro` - Loading spinner saat fetching data
- `ErrorState.astro` - Error display dengan retry button

## For AI Agents

### Component Props

```typescript
// EmailInput.astro
interface Props {
  domains?: string[];  // Default: ['yejufav.tech']
}

// OTPCard.astro
interface Props {
  id?: string;  // Default: 'otp-container'
}
```

### Template System

`OTPCard.astro` menggunakan `<template>` tags untuk dynamic content:
- `#otp-card-template` - Template untuk setiap OTP card
- `#no-otp-template` - Template untuk empty state

Templates di-clone dan di-populate oleh `polling.js`.

### Styling Guidelines

- Gunakan Tailwind utility classes langsung di HTML
- Hindari scoped `<style>` dengan `@apply` (Tailwind v4 issue)
- Custom styles taruh di `src/styles/global.css`

### Important IDs

Form dan UI elements menggunakan IDs untuk JavaScript:
- `#email-form`, `#email-input`, `#domain-select`
- `#submit-btn`, `#submit-text`, `#submit-icon`
- `#sound-toggle`, `#sound-icon-on`, `#sound-icon-off`
- `#otp-container`, `#empty-state`, `#loading-state`, `#error-state`
