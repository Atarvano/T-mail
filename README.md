# Nixon Store - OTP Viewer

Web app untuk melihat kode OTP Canva Premium tanpa perlu login.

## 🚀 Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

### Preview Build

```bash
npm run preview
```

## 📁 Project Structure

```
├── src/
│   ├── layouts/Layout.astro      # Base layout
│   ├── pages/index.astro         # Main page
│   ├── components/               # UI components
│   ├── scripts/polling.js        # Frontend logic
│   └── styles/global.css         # Tailwind + custom CSS
├── workers/
│   ├── email-worker/             # Email receiving worker
│   └── api-worker/               # API endpoints
├── database/schema.sql           # D1 database schema
└── wrangler.toml                 # Cloudflare config
```

## ☁️ Cloudflare Deployment

Lihat [CLOUDFLARE_SETUP.md](./CLOUDFLARE_SETUP.md) untuk panduan lengkap deployment.

## 🔧 Tech Stack

- **Frontend**: Astro.js + Tailwind CSS
- **Backend**: Cloudflare Workers
- **Database**: Cloudflare D1 (SQLite)
- **Email**: Cloudflare Email Routing
- **Hosting**: Cloudflare Pages

## 📝 License

© 2026 Nixon Store
