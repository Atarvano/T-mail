<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-01-18 | Updated: 2026-01-18 -->

# styles

## Purpose

Global CSS and Tailwind configuration for Apple-inspired light mode design system.

## Key Files

| File | Description |
|------|-------------|
| `global.css` | Main stylesheet with Tailwind v4 import, CSS custom properties (design tokens), custom utility classes, animations, and component-specific styles |

## For AI Agents

### Tailwind v4 Setup

```css
@import "tailwindcss";
```

Tailwind v4 uses `@import` instead of `@tailwind` directives.

### Design Tokens

```css
:root {
  /* Primary Colors */
  --bg-primary: #FFFFFF;
  --bg-secondary: #F5F5F7;
  --bg-tertiary: #FAFAFA;

  /* Text Colors */
  --text-primary: #1D1D1F;
  --text-secondary: #6E6E73;
  --text-tertiary: #86868B;

  /* Accent Colors */
  --accent: #0071E3;
  --accent-hover: #0077ED;
  --accent-light: #E8F4FD;

  /* Status Colors */
  --success: #34C759;
  --success-light: #E8F9ED;
  --error: #FF3B30;
  --error-light: #FEE9E7;
  --warning: #FF9500;
  --warning-light: #FFF4E5;

  /* Borders & Shadows */
  --border-light: #E5E5EA;
  --border-medium: #D1D1D6;
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 8px 30px rgba(0, 0, 0, 0.12);
  --shadow-xl: 0 20px 60px rgba(0, 0, 0, 0.15);

  /* Spacing */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --radius-2xl: 24px;
  --radius-full: 9999px;
}
```

### Custom Utility Classes

#### Buttons
- `.btn-primary` - Primary button with accent background, hover scale, shadow
- `.btn-secondary` - Secondary button with border, light background
- `.btn-icon` - Icon-only button with minimal styling

#### Forms
- `.input-field` - Standard input with border, focus ring, hover states
- `.email-box` - Dashed border box for email input container

#### Cards
- `.card` - Standard card with shadow and rounded corners (rounded-3xl)
- `.card-hover` - Card with hover lift effect
- `.card-flat` - Flat card with minimal shadow

#### Hero
- `.hero-container` - Hero section with gradient background
- `.hero-content` - Hero content wrapper with padding
- `.hero-title` - Large title styling (text-4xl lg:text-5xl)
- `.hero-subtitle` - Subtitle text styling
- `.feature-badge` - Small pill badge with icon support

#### OTP Display
- `.otp-code` - Large monospace OTP code display (text-4xl lg:text-5xl, letter-spacing: 0.3em)
- `.otp-type-badge` - Badge for email type (otp/login_alert)
- `.otp-type-badge.otp` - Blue styling for OTP type
- `.otp-type-badge.login_alert` - Orange styling for login alert type

#### Navigation
- `.nav-link` - Navigation link with hover state
- `.nav-link.active` - Active nav link with blue dot indicator

#### Status
- `.status-dot` - Small circular status indicator
- `.status-dot.active` - Green pulsing active status
- `.status-pill` - Status message pill container

#### Utilities
- `.copy-btn` - Copy button with hover scale effect
- `.empty-icon` - Empty state icon container with gradient
- `.error-container` - Error message container with red background
- `.glass` - Glass morphism effect (backdrop-filter blur)
- `.toast` - Toast notification at bottom center
- `.skeleton` - Loading skeleton with shimmer animation
- `.gradient-text` - Gradient text effect (accent to purple)
- `.line-clamp-1` - Truncate text to 1 line
- `.line-clamp-2` - Truncate text to 2 lines

### Animations

| Animation | Description | Duration |
|-----------|-------------|----------|
| `fadeIn` | Fade in with translateY(16px) | 0.4s |
| `slideInUp` | Slide up from translateY(24px) | 0.5s |
| `pulse-soft` | Soft opacity and scale pulse | 2s infinite |
| `spin-slow` | Slow rotation (loading spinner) | 1s infinite |
| `shimmer` | Background position shimmer (skeleton) | 2s infinite |
| `float` | Vertical float effect (-10px) | 3s infinite |
| `twinkle` | Opacity twinkle (stars) | 2s infinite |

#### Animation Classes
- `.animate-fade-in` - Apply fadeIn animation
- `.animate-slide-in-up` - Apply slideInUp animation
- `.animate-pulse-soft` - Apply pulse-soft animation
- `.animate-spin-slow` - Apply spin-slow animation (used on submit icon)
- `.animate-float` - Apply float animation (space illustration)
- `.animate-twinkle` - Apply twinkle animation (stars)

### Space Illustration Styles

- `.illustration-container` - Container for space illustration elements
- `.star` - Star element with twinkle animation
- `.planet` - Planet element with gradient
- `.mailbox-illustration` - Mailbox SVG with drop-shadow

### Card Stagger Animation

```css
.otp-card:nth-child(1) { animation-delay: 0ms; }
.otp-card:nth-child(2) { animation-delay: 50ms; }
.otp-card:nth-child(3) { animation-delay: 100ms; }
.otp-card:nth-child(4) { animation-delay: 150ms; }
.otp-card:nth-child(5) { animation-delay: 200ms; }
```

### Custom Scrollbar

- 8px width/height
- Rounded thumb with gray-400 background
- Hover state darkens thumb

### Important Notes

- **DO NOT use `@apply` in scoped `<style>` tags** (Tailwind v4 limitation)
- Put all custom styles in this global.css file
- Component-specific styles (e.g., `.otp-type-badge.otp`) are defined here
- Font stack: Inter → SF Pro Display → Segoe UI → Roboto
- All animations use cubic-bezier easing for smooth transitions
- Focus states use blue ring with 4px offset
