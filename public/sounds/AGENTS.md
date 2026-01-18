<!-- Parent: ../AGENTS.md -->
# public/sounds/

## Purpose

Audio files untuk notifications.

## Key Files

Direktori ini saat ini kosong. Sound notification diimplementasikan menggunakan Web Audio API (generated beep) instead of audio files.

## For AI Agents

### Current Implementation

Sound notification menggunakan programmatic beep via Web Audio API di `src/scripts/polling.js`:

```javascript
const oscillator = audioContext.createOscillator();
oscillator.frequency.value = 800;  // Hz
oscillator.type = 'sine';
```

### Adding Custom Sound (Optional)

Jika ingin menggunakan custom audio file:

1. Tambahkan file MP3/WAV ke direktori ini (e.g., `notification.mp3`)
2. Update `polling.js` untuk load dan play file:

```javascript
const response = await fetch('/sounds/notification.mp3');
const arrayBuffer = await response.arrayBuffer();
const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
```

### Important Notes

- Audio files harus kecil (< 50KB recommended)
- Supported formats: MP3, WAV, OGG
- User interaction required sebelum audio bisa diplay (browser policy)
