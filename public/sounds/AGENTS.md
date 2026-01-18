<!-- Parent: ../AGENTS.md -->
# public/sounds/

**Updated:** 2026-01-18

## Purpose

Audio files for notifications.

## Key Files

This directory is currently empty. Sound notifications are implemented using Web Audio API (generated beep) instead of audio files.

## For AI Agents

### Current Implementation

Sound notifications use programmatic beep via Web Audio API in `src/scripts/polling.js`:

```javascript
const oscillator = audioContext.createOscillator();
oscillator.frequency.value = 800;  // Hz
oscillator.type = 'sine';
```

### Adding Custom Sound (Optional)

If you want to use custom audio files:

1. Add MP3/WAV file to this directory (e.g., `notification.mp3`)
2. Update `polling.js` to load and play file:

```javascript
const response = await fetch('/sounds/notification.mp3');
const arrayBuffer = await response.arrayBuffer();
const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
```

### Important Notes

- Audio files should be small (< 50KB recommended)
- Supported formats: MP3, WAV, OGG
- User interaction required before audio can play (browser policy)
