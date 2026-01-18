<!-- Parent: ../AGENTS.md -->
# src/scripts/

## Purpose

Client-side JavaScript untuk interactivity.

## Key Files

- `polling.js` - Main client-side logic:
  - Form handling
  - API polling dengan smart backoff
  - OTP card rendering
  - Copy to clipboard
  - Sound notifications
  - LocalStorage for remembering email

## For AI Agents

### Key Functions

```javascript
// Polling
startPolling(email)    // Start polling for email
stopPolling()          // Stop polling
poll()                 // Single poll iteration

// UI State
showState(state)       // 'empty-state' | 'loading-state' | 'error-state' | 'otp-container'
setLoading(loading)    // Toggle loading state on button

// Notifications
enableSound()          // Enable sound (requires user interaction)
playNotificationSound() // Play notification beep

// Storage
saveEmail(email, remember)  // Save to localStorage/sessionStorage
getSavedEmail()             // Retrieve saved email
clearSavedEmail()           // Clear saved email

// Rendering
renderEmails(emails)   // Render OTP cards from API response
copyOTP(code, button)  // Copy OTP to clipboard

// Utilities
formatTimeAgo(date)    // Format timestamp as relative time
showToast(message)     // Show toast notification
```

### Smart Polling Logic

1. Base interval: 5 seconds
2. Pauses when tab is hidden (visibility API)
3. Backs off to 30 seconds after 2 minutes of no new emails
4. Backs off on rate limit (429) or errors

### Sound System

Uses Web Audio API:
- Must be enabled via user interaction (button click)
- Generates beep sound programmatically (no audio file needed)
- Falls back to visual notification (title flash) if audio fails

### Important Notes

- Script diload via `<script src="...">` di `index.astro`
- Runs on DOMContentLoaded
- All DOM queries use `getElementById` (IDs defined in components)
