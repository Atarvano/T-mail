<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-01-18 | Updated: 2026-01-18 -->

# components

## Purpose

Reusable Astro components for the Nixon Mail UI. Each component is self-contained and follows Apple Light Mode design principles with responsive design.

## Key Files

| File | Description |
|------|-------------|
| `EmailInput.astro` | Dashed border email form with Copy/Refresh buttons |
| `OTPCard.astro` | OTP display card with copy functionality |
| `EmptyState.astro` | Initial state before user input |
| `LoadingState.astro` | Loading spinner during fetch |
| `ErrorState.astro` | Error display with retry button |

## For AI Agents

### Responsive Design Pattern

All components use mobile-first responsive classes:

```html
<!-- Text -->
<p class="text-xs sm:text-sm">...</p>

<!-- Padding -->
<div class="p-4 sm:p-6">...</div>

<!-- Layout -->
<div class="flex flex-col sm:flex-row">...</div>

<!-- Icons -->
<svg class="w-4 h-4 sm:w-5 sm:h-5">...</svg>
```

### Design System

| Token | Value | Usage |
|-------|-------|-------|
| `--accent` | #0071E3 | Primary blue |
| `--bg-primary` | #FFFFFF | White background |
| `--bg-secondary` | #F5F5F7 | Gray background |
| `--success` | #34C759 | Success green |
| `--error` | #FF3B30 | Error red |

### Important IDs (for JavaScript)

| ID | Component | Purpose |
|----|-----------|---------|
| `#email-form` | EmailInput | Form element |
| `#email-input` | EmailInput | Text input |
| `#submit-btn` | EmailInput | Submit button |
| `#otp-container` | OTPCard | Results container |
| `#empty-state` | EmptyState | Empty view |
| `#loading-state` | LoadingState | Loading view |
| `#error-state` | ErrorState | Error view |

### Styling Guidelines

- Use Tailwind utility classes directly
- Avoid scoped `<style>` with `@apply`
- Custom styles go in `src/styles/global.css`
