/**
 * Nixon Store - OTP Viewer
 * Polling, Sound Notifications, and UI Logic
 */

// ========== CONFIGURATION ==========
const API_BASE = '/api';
const POLL_INTERVAL_BASE = 5000; // 5 seconds
const POLL_INTERVAL_MAX = 30000; // 30 seconds max

// ========== STATE ==========
let currentEmail = null;
let pollInterval = POLL_INTERVAL_BASE;
let pollTimeoutId = null;
let lastEmailId = null;
let noNewEmailsCount = 0;
let soundEnabled = false;
let audioContext = null;
let notificationBuffer = null;

// ========== STORAGE ==========
const STORAGE_KEY = 'mailtemp_email';
const REMEMBER_KEY = 'mailtemp_remember';

function saveEmail(email, remember) {
  if (remember) {
    localStorage.setItem(STORAGE_KEY, email);
    localStorage.setItem(REMEMBER_KEY, 'true');
  } else {
    sessionStorage.setItem(STORAGE_KEY, email);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(REMEMBER_KEY);
  }
}

function getSavedEmail() {
  return localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
}

function isRememberEnabled() {
  return localStorage.getItem(REMEMBER_KEY) === 'true';
}

function clearSavedEmail() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(REMEMBER_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
}

// ========== TOAST ==========
function showToast(message, duration = 3000) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), duration);
}

// ========== TIME FORMATTING ==========
function formatTimeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);

  if (diffSec < 60) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  if (diffHour < 24) return `${diffHour} jam lalu`;
  return date.toLocaleDateString('id-ID');
}

// ========== SOUND NOTIFICATIONS ==========
async function enableSound() {
  try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();

    // Create a simple beep sound
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.value = 0;

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.1);

    soundEnabled = true;
    updateSoundUI(true);
    showToast('Notifikasi suara diaktifkan');
    return true;
  } catch (error) {
    console.warn('Could not enable sound:', error);
    showToast('Tidak dapat mengaktifkan suara');
    return false;
  }
}

function disableSound() {
  soundEnabled = false;
  updateSoundUI(false);
  showToast('Notifikasi suara dinonaktifkan');
}

function updateSoundUI(enabled) {
  const iconOff = document.getElementById('sound-icon-off');
  const iconOn = document.getElementById('sound-icon-on');
  const label = document.getElementById('sound-label');

  if (enabled) {
    iconOff?.classList.add('hidden');
    iconOn?.classList.remove('hidden');
    if (label) label.textContent = 'Nonaktifkan notifikasi suara';
  } else {
    iconOff?.classList.remove('hidden');
    iconOn?.classList.add('hidden');
    if (label) label.textContent = 'Aktifkan notifikasi suara';
  }
}

async function playNotificationSound() {
  if (!soundEnabled || !audioContext) {
    showVisualNotification();
    return;
  }

  try {
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  } catch (error) {
    console.warn('Could not play sound:', error);
    showVisualNotification();
  }
}

function showVisualNotification() {
  const originalTitle = document.title;
  document.title = '🔔 OTP Baru!';
  setTimeout(() => {
    document.title = originalTitle;
  }, 3000);
}

// ========== UI STATE MANAGEMENT ==========
function showState(state) {
  const states = ['empty-state', 'loading-state', 'error-state', 'otp-container'];
  states.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', id !== state);
  });
}

function setLoading(loading) {
  const submitBtn = document.getElementById('submit-btn');
  const submitText = document.getElementById('submit-text');
  const submitIcon = document.getElementById('submit-icon');

  if (loading) {
    submitBtn?.setAttribute('disabled', 'true');
    if (submitText) submitText.textContent = 'Memuat...';
    submitIcon?.classList.add('animate-spin-slow');
  } else {
    submitBtn?.removeAttribute('disabled');
    if (submitText) submitText.textContent = 'Cek OTP';
    submitIcon?.classList.remove('animate-spin-slow');
  }
}

// ========== RENDER OTP CARDS ==========
function renderEmails(emails) {
  const container = document.getElementById('otp-container');
  const template = document.getElementById('otp-card-template');

  if (!container || !template) return;

  if (!emails || emails.length === 0) {
    container.innerHTML = '';
    const noOtpTemplate = document.getElementById('no-otp-template');
    if (noOtpTemplate) {
      container.appendChild(noOtpTemplate.content.cloneNode(true));
    }
    container.classList.remove('hidden');
    return;
  }

  container.innerHTML = '';

  emails.forEach(email => {
    const card = template.content.cloneNode(true);
    const cardEl = card.querySelector('.otp-card');

    cardEl.dataset.emailId = email.id;

    // Type badge
    const badge = card.querySelector('.otp-type-badge');
    badge.textContent = email.email_type === 'otp' ? 'OTP' : 'Login Alert';
    badge.classList.add(email.email_type);

    // Time
    card.querySelector('.otp-time').textContent = formatTimeAgo(email.created_at);

    // OTP Code
    const otpValue = card.querySelector('.otp-value');
    otpValue.textContent = email.otp_code || '------';

    // Subject
    card.querySelector('.otp-subject').textContent = email.subject || '';

    // From
    card.querySelector('.otp-from').textContent = email.from_email || '';

    // Copy button
    const copyBtn = card.querySelector('.copy-btn');
    copyBtn.addEventListener('click', () => copyOTP(email.otp_code, copyBtn));

    container.appendChild(card);
  });

  container.classList.remove('hidden');
}

// ========== COPY OTP ==========
async function copyOTP(code, button) {
  if (!code) {
    showToast('Tidak ada kode untuk disalin');
    return;
  }

  try {
    await navigator.clipboard.writeText(code);

    const copyIcon = button.querySelector('.copy-icon');
    const checkIcon = button.querySelector('.check-icon');

    copyIcon?.classList.add('hidden');
    checkIcon?.classList.remove('hidden');

    showToast('Kode OTP disalin!');

    setTimeout(() => {
      copyIcon?.classList.remove('hidden');
      checkIcon?.classList.add('hidden');
    }, 2000);
  } catch (error) {
    showToast('Gagal menyalin kode');
  }
}

// ========== FETCH EMAILS ==========
async function fetchEmails(email) {
  try {
    const response = await fetch(`${API_BASE}/emails?email=${encodeURIComponent(email)}`);

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    throw error;
  }
}

// ========== POLLING ==========
async function poll() {
  if (!currentEmail) return;

  try {
    const data = await fetchEmails(currentEmail);

    if (data.emails && data.emails.length > 0) {
      const latestId = data.emails[0].id;

      if (lastEmailId && latestId !== lastEmailId) {
        // New email!
        playNotificationSound();
        noNewEmailsCount = 0;
        pollInterval = POLL_INTERVAL_BASE;
      }

      lastEmailId = latestId;
      renderEmails(data.emails);
      showState('otp-container');
    } else {
      noNewEmailsCount++;
      if (noNewEmailsCount > 24) { // 2 minutes
        pollInterval = Math.min(pollInterval * 1.5, POLL_INTERVAL_MAX);
      }
      renderEmails([]);
      showState('otp-container');
    }
  } catch (error) {
    console.error('Polling error:', error);

    if (error.message.includes('429')) {
      pollInterval = Math.min(pollInterval * 2, 60000);
      showToast('Terlalu banyak permintaan. Melambat...');
    }
  }

  scheduleNextPoll();
}

function scheduleNextPoll() {
  if (pollTimeoutId) clearTimeout(pollTimeoutId);
  pollTimeoutId = setTimeout(poll, pollInterval);
}

function stopPolling() {
  if (pollTimeoutId) {
    clearTimeout(pollTimeoutId);
    pollTimeoutId = null;
  }
}

function startPolling(email) {
  currentEmail = email;
  lastEmailId = null;
  noNewEmailsCount = 0;
  pollInterval = POLL_INTERVAL_BASE;
  poll();
}

// ========== VISIBILITY API ==========
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopPolling();
  } else if (currentEmail) {
    poll();
  }
});

// ========== FORM HANDLING ==========
async function handleSubmit(event) {
  event.preventDefault();

  const emailInput = document.getElementById('email-input');
  const domainSelect = document.getElementById('domain-select');
  const rememberCheck = document.getElementById('remember-email');

  const emailName = emailInput.value.trim();
  const domain = domainSelect.value;
  const remember = rememberCheck.checked;

  if (!emailName) {
    showToast('Masukkan nama email');
    emailInput.focus();
    return;
  }

  const fullEmail = `${emailName}@${domain}`;

  setLoading(true);
  showState('loading-state');

  try {
    const data = await fetchEmails(fullEmail);

    saveEmail(fullEmail, remember);
    currentEmail = fullEmail;

    renderEmails(data.emails || []);
    showState('otp-container');
    startPolling(fullEmail);

  } catch (error) {
    const errorMsg = document.getElementById('error-message');
    if (errorMsg) errorMsg.textContent = error.message;
    showState('error-state');
  } finally {
    setLoading(false);
  }
}

// ========== INITIALIZATION ==========
function init() {
  // Form submit
  const form = document.getElementById('email-form');
  form?.addEventListener('submit', handleSubmit);

  // Sound toggle
  const soundToggle = document.getElementById('sound-toggle');
  soundToggle?.addEventListener('click', () => {
    if (soundEnabled) {
      disableSound();
    } else {
      enableSound();
    }
  });

  // Retry button
  const retryBtn = document.getElementById('retry-btn');
  retryBtn?.addEventListener('click', () => {
    if (currentEmail) {
      showState('loading-state');
      poll();
    } else {
      showState('empty-state');
    }
  });

  // Load saved email
  const savedEmail = getSavedEmail();
  if (savedEmail) {
    const [name, domain] = savedEmail.split('@');
    const emailInput = document.getElementById('email-input');
    const domainSelect = document.getElementById('domain-select');
    const rememberCheck = document.getElementById('remember-email');

    if (emailInput) emailInput.value = name;
    if (domainSelect) {
      const option = Array.from(domainSelect.options).find(o => o.value === domain);
      if (option) domainSelect.value = domain;
    }
    if (rememberCheck) rememberCheck.checked = isRememberEnabled();
  }

  // Show initial state
  showState('empty-state');
}

// Run on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
