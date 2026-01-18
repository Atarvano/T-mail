<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-01-18 | Updated: 2026-01-18 -->

# scripts

## Purpose

Client-side JavaScript for interactivity.

## Key Files

| File | Description |
|------|-------------|
| `polling.js` | Main client-side logic for form handling, API polling, OTP rendering, clipboard, sound notifications, and localStorage |

## For AI Agents

### Key Functions

```javascript
// Polling
startPolling(email)    // Start polling for email
stopPolling()          // Stop polling
poll()                 // Single poll iteration
scheduleNextPoll()     // Schedule next poll with current interval

// UI State Management
showState(state)       // 'empty-state' | 'loading-state' | 'error-state' | 'otp-container'
setLoading(loading)    // Toggle loading state on submit button

// Sound Notifications
enableSound()          // Enable sound (requires user interaction)
disableSound()         // Disable sound notifications
playNotificationSound() // Play notification beep
showVisualNotification() // Flash title with "🔔 New OTP!"
updateSoundUI(enabled) // Update sound toggle button UI

// Storage (LocalStorage/SessionStorage)
saveEmail(email, remember)  // Save to localStorage (if remember) or sessionStorage
getSavedEmail()             // Retrieve saved email
isRememberEnabled()         // Check if remember is enabled
clearSavedEmail()           // Clear saved email from all storage

// Rendering
renderEmails(emails)   // Render OTP cards from API response
copyOTP(code, button)  // Copy OTP to clipboard and show feedback

// Utilities
formatTimeAgo(date)    // Format timestamp as relative time (Just now, 5m ago, 2h ago)
showToast(message)     // Show toast notification (3 second duration)

// Form Handling
handleSubmit(event)    // Handle form submission
init()                 // Initialize all event listeners and load saved state
```

### Smart Polling Logic

1. **Base interval**: 5 seconds (POLL_INTERVAL_BASE)
2. **Max interval**: 30 seconds (POLL_INTERVAL_MAX)
3. **Backoff strategy**:
   - Pauses when tab is hidden (Visibility API)
   - Backs off to 1.5x interval after 2 minutes (24 polls) of no new emails
   - Backs off to 2x interval on rate limit (429) errors, up to 60 seconds
4. **New email detection**: Compares latest email ID to trigger notifications

### Sound System

Uses Web Audio API:
- Must be enabled via user interaction (sound toggle button)
- Generates beep sound programmatically (800Hz sine wave, 0.3s duration)
- Falls back to visual notification (title flash) if audio fails or is disabled
- Handles suspended AudioContext state

### State Management

| Element ID | Purpose |
|------------|---------|
| `#email-form` | Form element for submission |
| `#email-input` | Email name input field |
| `#domain-select` | Domain dropdown |
| `#remember-email` | Remember checkbox |
| `#submit-btn` | Submit button |
| `#submit-text` | Submit button text span |
| `#submit-icon` | Submit button icon (spins on loading) |
| `#empty-state` | Initial empty view |
| `#loading-state` | Loading spinner view |
| `#error-state` | Error message view |
| `#otp-container` | OTP cards container |
| `#otp-card-template` | Template for OTP card cloning |
| `#no-otp-template` | Template for "no OTP yet" message |
| `#sound-toggle` | Sound toggle button |
| `#sound-icon-off` | Sound off icon |
| `#sound-icon-on` | Sound on icon |
| `#sound-label` | Sound button label text |
| `#retry-btn` | Error state retry button |

### Configuration Constants

```javascript
const API_BASE = '/api';
const POLL_INTERVAL_BASE = 5000;  // 5 seconds
const POLL_INTERVAL_MAX = 30000;  // 30 seconds
const STORAGE_KEY = 'mailtemp_email';
const REMEMBER_KEY = 'mailtemp_remember';
```

### Important Notes

- Script is loaded via `<script src="../scripts/polling.js">` in `index.astro`
- Runs on DOMContentLoaded (or immediately if DOM already loaded)
- All DOM queries use `getElementById` for performance
- Visibility API pauses polling when tab is hidden to save resources
- Templates use `.content.cloneNode(true)` for efficient rendering
